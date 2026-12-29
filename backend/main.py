
from fastapi import (
    FastAPI, Depends, HTTPException, Header, UploadFile, File
)
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import or_
from contextlib import asynccontextmanager
import os

from database import Base, engine, SessionLocal, get_db
from models import User, Document, DocumentShare
from schemas import DocumentCreate, DocumentUpdate, ShareCreate


def initialize_database():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        demo_users = [
            ("Raghava", "raghava@ajaia.demo"),
            ("Priya", "priya@ajaia.demo"),
            ("Rahul", "rahul@ajaia.demo"),
        ]

        for name, email in demo_users:
            existing = db.query(User).filter(User.email == email).first()
            if not existing:
                db.add(User(name=name, email=email))

        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="Ajaia Docs API",
    description="Collaborative document management platform",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("FRONTEND_URL", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------
# Authentication helper
# -------------------------------

def get_current_user(
    user_id: int = Header(alias="X-User-Id"),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid user")

    return user


def get_document_access(
    document_id: int,
    user: User,
    db: Session
):
    document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    if document.owner_id == user.id:
        return document, "owner"

    share = db.query(DocumentShare).filter(
        DocumentShare.document_id == document_id,
        DocumentShare.user_id == user.id
    ).first()

    if not share:
        raise HTTPException(status_code=403, detail="Access denied")

    return document, share.permission


def serialize_document(document, permission, db):
    owner = db.query(User).filter(
        User.id == document.owner_id
    ).first()

    return {
        "id": document.id,
        "title": document.title,
        "content": document.content or "",
        "owner_id": document.owner_id,
        "owner_name": owner.name if owner else "Unknown",
        "permission": permission,
        "created_at": document.created_at,
        "updated_at": document.updated_at
    }


# -------------------------------
# Health and users
# -------------------------------

@app.get("/")
def root():
    return {"message": "Welcome to Ajaia Docs API"}


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "application": "Ajaia Docs"
    }


@app.get("/users")
def list_users(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    users = db.query(User).filter(User.id != current_user.id).all()

    return [
        {"id": user.id, "name": user.name, "email": user.email}
        for user in users
    ]


# -------------------------------
# Document creation and listing
# -------------------------------

@app.post("/documents", status_code=201)
def create_document(
    payload: DocumentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document = Document(
        title=payload.title.strip(),
        content=payload.content,
        owner_id=current_user.id
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return serialize_document(document, "owner", db)


@app.get("/documents")
def list_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    owned = db.query(Document).filter(
        Document.owner_id == current_user.id
    ).all()

    shared = (
        db.query(Document, DocumentShare.permission)
        .join(
            DocumentShare,
            DocumentShare.document_id == Document.id
        )
        .filter(DocumentShare.user_id == current_user.id)
        .all()
    )

    return {
        "owned": [
            serialize_document(doc, "owner", db)
            for doc in owned
        ],
        "shared": [
            serialize_document(doc, permission, db)
            for doc, permission in shared
        ]
    }


@app.get("/documents/{document_id}")
def get_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document, permission = get_document_access(
        document_id, current_user, db
    )

    return serialize_document(document, permission, db)


# -------------------------------
# Edit and rename documents
# -------------------------------

@app.patch("/documents/{document_id}")
def update_document(
    document_id: int,
    payload: DocumentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document, permission = get_document_access(
        document_id, current_user, db
    )

    if permission == "viewer":
        raise HTTPException(
            status_code=403,
            detail="Viewer permission cannot edit this document"
        )

    if payload.title is not None:
        document.title = payload.title.strip()

    if payload.content is not None:
        document.content = payload.content

    db.commit()
    db.refresh(document)

    return serialize_document(document, permission, db)


# -------------------------------
# Document sharing
# -------------------------------

@app.post("/documents/{document_id}/share")
def share_document(
    document_id: int,
    payload: ShareCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    if document.owner_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the document owner can manage sharing"
        )

    recipient = db.query(User).filter(
        User.email == payload.email.strip().lower()
    ).first()

    if not recipient:
        raise HTTPException(
            status_code=404,
            detail="User not found. Use a seeded demo account."
        )

    if recipient.id == current_user.id:
        raise HTTPException(
            status_code=400,
            detail="You cannot share a document with yourself"
        )

    existing = db.query(DocumentShare).filter(
        DocumentShare.document_id == document_id,
        DocumentShare.user_id == recipient.id
    ).first()

    if existing:
        existing.permission = payload.permission
        message = "Sharing permission updated"
    else:
        db.add(DocumentShare(
            document_id=document_id,
            user_id=recipient.id,
            permission=payload.permission
        ))
        message = "Document shared successfully"

    db.commit()

    return {
        "message": message,
        "document_id": document_id,
        "shared_with": recipient.email,
        "permission": payload.permission
    }


# -------------------------------
# Import TXT and Markdown files
# -------------------------------

@app.post("/documents/upload", status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    filename = file.filename or ""

    if not filename.lower().endswith((".txt", ".md")):
        raise HTTPException(
            status_code=400,
            detail="Only .txt and .md files are supported"
        )

    raw_content = await file.read(2 * 1024 * 1024 + 1)

    if len(raw_content) > 2 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 2 MB"
        )

    try:
        content = raw_content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="File must contain valid UTF-8 text"
        )

    document = Document(
        title=filename.rsplit(".", 1)[0] or "Imported document",
        content=content,
        owner_id=current_user.id
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    return serialize_document(document, "owner", db)
