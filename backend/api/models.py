"""
In-memory storage + Pydantic models.
Production would swap storage for a real DB (PostgreSQL, SQLite, etc.)
"""
import uuid
from datetime import datetime
from pydantic import BaseModel

# ── Pydantic schemas ──────────────────────────────────────────────────────────

class NoteCreate(BaseModel):
    title: str
    content: str

class Note(BaseModel):
    id: str
    title: str
    content: str
    created_at: str
    user_id: str

class UserCreate(BaseModel):
    username: str
    password: str

class User(BaseModel):
    id: str
    username: str

class TokenResponse(BaseModel):
    token: str
    user: User

# ── In-memory store ───────────────────────────────────────────────────────────

_users: dict[str, dict] = {}        # token -> {id, username, password}
_notes: dict[str, list[dict]] = {}  # user_id -> [note, ...]


def create_user(username: str, password: str) -> tuple[str, User]:
    """Register a new user and return (token, User)."""
    if any(u["username"] == username for u in _users.values()):
        raise ValueError("Username already taken")
    user_id = str(uuid.uuid4())
    token = str(uuid.uuid4())
    _users[token] = {"id": user_id, "username": username, "password": password}
    _notes[user_id] = []
    return token, User(id=user_id, username=username)


def authenticate(username: str, password: str) -> tuple[str, User]:
    """Return (token, User) if credentials match."""
    for token, u in _users.items():
        if u["username"] == username and u["password"] == password:
            return token, User(id=u["id"], username=u["username"])
    raise ValueError("Invalid credentials")


def get_user_by_token(token: str) -> User | None:
    u = _users.get(token)
    if not u:
        return None
    return User(id=u["id"], username=u["username"])


def get_notes(user_id: str) -> list[Note]:
    return [Note(**n) for n in _notes.get(user_id, [])]


def add_note(user_id: str, title: str, content: str) -> Note:
    note = Note(
        id=str(uuid.uuid4()),
        title=title,
        content=content,
        created_at=datetime.utcnow().isoformat(),
        user_id=user_id,
    )
    _notes.setdefault(user_id, []).append(note.model_dump())
    return note


def delete_note(user_id: str, note_id: str) -> bool:
    notes = _notes.get(user_id, [])
    before = len(notes)
    _notes[user_id] = [n for n in notes if n["id"] != note_id]
    return len(_notes[user_id]) < before
