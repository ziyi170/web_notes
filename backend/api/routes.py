"""
RESTful API routes.

Auth endpoints:
  POST /api/auth/register
  POST /api/auth/login

Notes endpoints (require Bearer token):
  GET    /api/notes
  POST   /api/notes
  DELETE /api/notes/{note_id}
"""
from fastapi import APIRouter, HTTPException, Header
from api.models import (
    NoteCreate, Note, UserCreate, TokenResponse,
    create_user, authenticate, get_user_by_token,
    get_notes, add_note, delete_note,
)

router = APIRouter()


# ── helpers ───────────────────────────────────────────────────────────────────

def _current_user(authorization: str | None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization.split(" ", 1)[1]
    user = get_user_by_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user


# ── auth ──────────────────────────────────────────────────────────────────────

@router.post("/auth/register", response_model=TokenResponse)
async def register(body: UserCreate):
    try:
        token, user = create_user(body.username, body.password)
        return TokenResponse(token=token, user=user)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/auth/login", response_model=TokenResponse)
async def login(body: UserCreate):
    try:
        token, user = authenticate(body.username, body.password)
        return TokenResponse(token=token, user=user)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


# ── notes ─────────────────────────────────────────────────────────────────────

@router.get("/notes", response_model=list[Note])
async def list_notes(authorization: str | None = Header(default=None)):
    user = _current_user(authorization)
    return get_notes(user.id)


@router.post("/notes", response_model=Note, status_code=201)
async def create_note(
    body: NoteCreate,
    authorization: str | None = Header(default=None),
):
    user = _current_user(authorization)
    return add_note(user.id, body.title, body.content)


@router.delete("/notes/{note_id}", status_code=204)
async def remove_note(
    note_id: str,
    authorization: str | None = Header(default=None),
):
    user = _current_user(authorization)
    if not delete_note(user.id, note_id):
        raise HTTPException(status_code=404, detail="Note not found")
