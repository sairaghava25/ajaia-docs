# Ajaia Docs – System Architecture

## 1. Overview

Ajaia Docs is a lightweight collaborative document editor that allows users to create, edit, upload, and share documents. The application uses a Next.js frontend, FastAPI backend, and relational database.

The application is deployed using Vercel for the frontend and Render for the backend and PostgreSQL database.

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Rich Text Editor | TipTap |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Database | PostgreSQL (production), SQLite (local development) |
| Deployment | Vercel and Render |

## 3. High-Level Architecture

```text
             User / Browser
                   |
                   v
          Next.js Frontend
          (Vercel Deployment)
                   |
                   | HTTP Requests
                   | X-User-Id Header
                   v
            FastAPI Backend
          (Render Deployment)
                   |
                   v
             SQLAlchemy ORM
                   |
                   v
             PostgreSQL DB
              (Production)
```

For local development, the backend can use SQLite instead of PostgreSQL.

## 4. Frontend Architecture

The frontend is built with Next.js and TypeScript.

Responsibilities include:

- Displaying the document dashboard.
- Creating and renaming documents.
- Providing a rich text editing experience through TipTap.
- Supporting automatic saving of document changes.
- Uploading supported text and Markdown files.
- Sharing documents with viewer or editor permissions.
- Displaying owned and shared documents.
- Communicating with the backend through HTTP API requests.

The frontend reads the backend URL from the `NEXT_PUBLIC_API_URL` environment variable.

## 5. Backend Architecture

The backend is developed using FastAPI.

Responsibilities include:

- Exposing REST API endpoints.
- Creating and retrieving documents.
- Updating document titles and content.
- Handling document uploads.
- Managing document sharing permissions.
- Validating incoming request data.
- Checking whether users have access to documents.
- Persisting application data through SQLAlchemy.

## 6. Database Architecture

SQLAlchemy manages database interactions.

The application stores information such as:

- Users
- Documents
- Document ownership
- Document content
- Sharing permissions
- Creation and update timestamps

SQLite is used for local development, while PostgreSQL is used in production.

## 7. Document Sharing and Permissions

Documents support three permission levels:

- **Owner:** Can manage and edit their document.
- **Editor:** Can modify shared document content.
- **Viewer:** Can access the document without editing it.

The backend validates document access before allowing protected operations.

## 8. API Communication

The frontend communicates with the backend using HTTP requests.

Important API endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check backend health |
| GET | `/users` | Retrieve demo users |
| POST | `/documents` | Create a document |
| GET | `/documents` | Retrieve accessible documents |
| GET | `/documents/{id}` | Retrieve a specific document |
| PATCH | `/documents/{id}` | Update a document |
| POST | `/documents/{id}/share` | Share a document |
| POST | `/documents/upload` | Upload a document |

## 9. Deployment Architecture

### Frontend
- Hosted on Vercel.
- Uses `NEXT_PUBLIC_API_URL` to connect to the backend.

### Backend
- Hosted on Render.
- Runs using Uvicorn and FastAPI.
- Uses environment variables for production configuration.

### Database
- PostgreSQL hosted on Render.
- Connected through the `DATABASE_URL` environment variable.

## 10. Security and Limitations

- Backend validates document permissions before protected operations.
- CORS is configured for the deployed frontend.
- Database configuration is managed through environment variables.
- Demo user identification currently uses the `X-User-Id` request header.
- This demo does not implement production-grade authentication. A real deployment should use secure authentication, authorization, and session or token management.

## 11. Future Improvements

- Production-grade authentication.
- Real-time collaborative editing.
- Document version history.
- Richer file import and export support.
- Audit logs and activity tracking.
- More advanced access management.

---

**Project:** Ajaia Docs  
**Repository:** https://github.com/sairaghava25/ajaia-docs  
**Frontend:** https://ajaia-docs-esw681ujt-raghava-projects1.vercel.app/  
**Backend:** https://ajaia-docs-fcdq.onrender.com/