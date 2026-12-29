# Ajaia Docs – Collaborative Document Editor

Ajaia Docs is a lightweight collaborative document editing application inspired by Google Docs. It allows users to create, edit, organize, upload, and share documents through a simple and intuitive interface.

**Live Application:** https://ajaia-docs-esw681ujt-raghava-projects1.vercel.app/

**Backend API:** https://ajaia-docs-fcdq.onrender.com/

**API Documentation:** https://ajaia-docs-fcdq.onrender.com/docs

## Features

- **Document Management:** Create, view, rename, and edit documents.
- **Rich Text Editing:** Supports bold, italic, underline, headings, and lists.
- **Auto-Save:** Automatically saves document changes.
- **Document Upload:** Upload `.txt` and `.md` files up to 2 MB.
- **Document Sharing:** Share documents with other users.
- **Access Permissions:** Supports viewer and editor permissions.
- **Workspace:** Separate owned and shared documents.
- **Persistent Storage:** PostgreSQL in the deployed environment.
- **Input Validation:** Handles unsupported files and invalid requests.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Rich Text Editor | TipTap |
| Backend | Python, FastAPI |
| ORM | SQLAlchemy |
| Database | PostgreSQL, SQLite |
| Testing | Pytest, HTTPX |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## System Architecture

The application follows a client-server architecture.

1. The Next.js frontend provides the document dashboard and rich-text editor.
2. The frontend communicates with the FastAPI backend through REST APIs.
3. FastAPI handles document operations, validation, and access permissions.
4. SQLAlchemy manages database operations.
5. PostgreSQL stores users, documents, and sharing information.

## Project Structure

```text
ajaia-docs/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── tests/
│       └── test_main.py
│
├── frontend/
│   ├── src/
│   │   └── app/
│   │       ├── editor/
│   │       │   └── [id]/
│   │       │       └── page.tsx
│   │       ├── page.tsx
│   │       ├── layout.tsx
│   │       └── globals.css
│   ├── package.json
│   └── .gitignore
│
├── .gitignore
└── README.md
```

## Local Setup Instructions

### Prerequisites

- Python 3.11 or later
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sairaghava25/ajaia-docs.git
cd ajaia-docs
```

### 2. Start the backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start FastAPI:

```bash
uvicorn main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start Next.js:

```bash
npm run dev
```

Frontend URL: `http://localhost:3000`

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `DATABASE_URL` | Database connection string |
| `FRONTEND_URL` | Allowed frontend origin for CORS |

When `DATABASE_URL` is not provided, the backend uses its local SQLite database.

### Frontend

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/users` | List demo users |
| POST | `/documents` | Create document |
| GET | `/documents` | List accessible documents |
| GET | `/documents/{id}` | Retrieve document |
| PATCH | `/documents/{id}` | Update document |
| POST | `/documents/{id}/share` | Share document |
| POST | `/documents/upload` | Upload document |

## Testing

Backend tests are implemented using Pytest and an isolated in-memory SQLite database.

Run tests:

```bash
cd backend
pytest -v
```

The test suite covers document creation, retrieval, updates, access permissions, sharing, file uploads, validation, and invalid users.

**Latest local test result:** 9 tests passed.

## Demo Users

| Name | Email | User ID |
|---|---|---|
| Raghava | raghava@ajaia.demo | 1 |
| Priya | priya@ajaia.demo | 2 |
| Rahul | rahul@ajaia.demo | 3 |

The application currently uses simulated user selection through an `X-User-Id` request header. This is intended for demonstration purposes and is not production-grade authentication.

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: Render PostgreSQL

The frontend and backend are deployed separately and communicate through the configured API URL.

## Future Improvements

- Secure authentication and authorization.
- Real-time collaborative editing.
- Document version history.
- Comments and suggestions.
- Advanced document export options.
- Improved file format support.

## Author

**Raghava**

GitHub: https://github.com/sairaghava25

Project Repository: https://github.com/sairaghava25/ajaia-docs

---

*Built as a collaborative document management application using modern full-stack technologies.*