# web_notes
# Notes App — Full Stack Web Application

A full-stack notes application built with **FastAPI** (Python backend) and **React** (frontend), containerised with **Docker**.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | FastAPI + Pydantic |
| Frontend | React 18 |
| Auth | Token-based (Bearer) |
| Containerisation | Docker + docker-compose |
| Tests | pytest + FastAPI TestClient |

## Project Structure

```
notes-app/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── api/
│   │   ├── routes.py        # REST endpoints
│   │   └── models.py        # Pydantic schemas + in-memory store
│   ├── tests/
│   │   └── test_api.py      # Unit tests (pytest)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   └── index.js
│   ├── public/
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## Quick Start

### Option A — Local development

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
# API docs at http://localhost:8000/docs

# Frontend (new terminal)
cd frontend
npm install
npm start
# App at http://localhost:3000
```

### Option B — Docker

```bash
docker-compose up --build
# App at http://localhost:3000
```

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, get token |
| GET | `/api/notes` | Bearer | List all notes |
| POST | `/api/notes` | Bearer | Create a note |
| DELETE | `/api/notes/{id}` | Bearer | Delete a note |
| GET | `/api/health` | — | Health check |

## Running Tests

```bash
cd backend
pytest tests/ -v
```

## License

MIT
