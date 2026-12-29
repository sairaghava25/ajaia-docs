import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import main
from database import Base, get_db
from models import User


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

    TestingSessionLocal = sessionmaker(
        autocommit=False,
        autoflush=False,
        bind=test_engine,
    )

    Base.metadata.create_all(bind=test_engine)

    db = TestingSessionLocal()
    db.add_all([
        User(id=1, name="Raghava", email="raghava@ajaia.demo"),
        User(id=2, name="Priya", email="priya@ajaia.demo"),
        User(id=3, name="Rahul", email="rahul@ajaia.demo"),
    ])
    db.commit()
    db.close()

    def override_get_db():
        session = TestingSessionLocal()
        try:
            yield session
        finally:
            session.close()

    main.app.dependency_overrides[get_db] = override_get_db

    test_client = TestClient(main.app)
    yield test_client

    test_client.close()
    main.app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)
    test_engine.dispose()


def test_health_endpoint(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_create_and_list_document(client):
    headers = {"X-User-Id": "1"}

    create_response = client.post(
        "/documents",
        headers=headers,
        json={
            "title": "Test Document",
            "content": "Hello Ajaia Docs",
        },
    )

    assert create_response.status_code == 201
    assert create_response.json()["title"] == "Test Document"
    assert create_response.json()["permission"] == "owner"

    list_response = client.get("/documents", headers=headers)

    assert list_response.status_code == 200
    assert len(list_response.json()["owned"]) == 1
    assert list_response.json()["owned"][0]["title"] == "Test Document"


def test_update_document_title_and_content(client):
    headers = {"X-User-Id": "1"}

    created = client.post(
        "/documents",
        headers=headers,
        json={"title": "Old Title", "content": "Old content"},
    )

    document_id = created.json()["id"]

    response = client.patch(
        f"/documents/{document_id}",
        headers=headers,
        json={"title": "New Title", "content": "Updated content"},
    )

    assert response.status_code == 200
    assert response.json()["title"] == "New Title"
    assert response.json()["content"] == "Updated content"


def test_user_cannot_access_unshared_document(client):
    headers = {"X-User-Id": "1"}

    created = client.post(
        "/documents",
        headers=headers,
        json={"title": "Private Document"},
    )

    document_id = created.json()["id"]

    response = client.get(
        f"/documents/{document_id}",
        headers={"X-User-Id": "2"},
    )

    assert response.status_code == 403


def test_share_viewer_cannot_edit_document(client):
    owner_headers = {"X-User-Id": "1"}

    created = client.post(
        "/documents",
        headers=owner_headers,
        json={"title": "Shared Document", "content": "Original"},
    )

    document_id = created.json()["id"]

    share_response = client.post(
        f"/documents/{document_id}/share",
        headers=owner_headers,
        json={
            "email": "priya@ajaia.demo",
            "permission": "viewer",
        },
    )

    assert share_response.status_code == 200

    viewer_headers = {"X-User-Id": "2"}

    get_response = client.get(
        f"/documents/{document_id}",
        headers=viewer_headers,
    )

    assert get_response.status_code == 200
    assert get_response.json()["permission"] == "viewer"

    edit_response = client.patch(
        f"/documents/{document_id}",
        headers=viewer_headers,
        json={"content": "Unauthorized edit"},
    )

    assert edit_response.status_code == 403


def test_shared_editor_can_edit_document(client):
    owner_headers = {"X-User-Id": "1"}

    created = client.post(
        "/documents",
        headers=owner_headers,
        json={"title": "Editor Document", "content": "Original"},
    )

    document_id = created.json()["id"]

    client.post(
        f"/documents/{document_id}/share",
        headers=owner_headers,
        json={
            "email": "priya@ajaia.demo",
            "permission": "editor",
        },
    )

    response = client.patch(
        f"/documents/{document_id}",
        headers={"X-User-Id": "2"},
        json={"content": "Edited by Priya"},
    )

    assert response.status_code == 200
    assert response.json()["content"] == "Edited by Priya"


def test_upload_text_file(client):
    response = client.post(
        "/documents/upload",
        headers={"X-User-Id": "1"},
        files={
            "file": (
                "notes.txt",
                b"Uploaded document content",
                "text/plain",
            )
        },
    )

    assert response.status_code == 201
    assert response.json()["title"] == "notes"
    assert response.json()["content"] == "Uploaded document content"


def test_upload_rejects_unsupported_file(client):
    response = client.post(
        "/documents/upload",
        headers={"X-User-Id": "1"},
        files={
            "file": (
                "image.png",
                b"fake image",
                "image/png",
            )
        },
    )

    assert response.status_code == 400
    assert "Only .txt and .md" in response.json()["detail"]


def test_invalid_user_is_rejected(client):
    response = client.get(
        "/documents",
        headers={"X-User-Id": "999"},
    )

    assert response.status_code == 401
