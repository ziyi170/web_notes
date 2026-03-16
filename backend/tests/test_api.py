import uuid
import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def unique_user():
    return {"username": f"user_{uuid.uuid4().hex[:8]}", "password": "pass123"}

@pytest.fixture
def auth_token():
    user = unique_user()
    res = client.post("/api/auth/register", json=user)
    assert res.status_code == 200
    return res.json()["token"]

@pytest.fixture
def auth_headers(auth_token):
    return {"Authorization": f"Bearer {auth_token}"}

def test_register_success():
    res = client.post("/api/auth/register", json=unique_user())
    assert res.status_code == 200
    assert "token" in res.json()

def test_register_duplicate_username():
    user = unique_user()
    client.post("/api/auth/register", json=user)
    res = client.post("/api/auth/register", json=user)
    assert res.status_code == 400

def test_login_success():
    user = unique_user()
    client.post("/api/auth/register", json=user)
    res = client.post("/api/auth/login", json=user)
    assert res.status_code == 200
    assert "token" in res.json()

def test_login_wrong_password():
    user = unique_user()
    client.post("/api/auth/register", json=user)
    res = client.post("/api/auth/login", json={"username": user["username"], "password": "wrong"})
    assert res.status_code == 401

def test_create_note(auth_headers):
    res = client.post("/api/notes", json={"title": "Hello", "content": "World"}, headers=auth_headers)
    assert res.status_code == 201
    assert res.json()["title"] == "Hello"

def test_list_notes(auth_headers):
    client.post("/api/notes", json={"title": "Note 1", "content": "..."}, headers=auth_headers)
    client.post("/api/notes", json={"title": "Note 2", "content": "..."}, headers=auth_headers)
    res = client.get("/api/notes", headers=auth_headers)
    assert res.status_code == 200
    assert len(res.json()) >= 2

def test_delete_note(auth_headers):
    create_res = client.post("/api/notes", json={"title": "To delete", "content": "bye"}, headers=auth_headers)
    note_id = create_res.json()["id"]
    assert client.delete(f"/api/notes/{note_id}", headers=auth_headers).status_code == 204

def test_delete_nonexistent_note(auth_headers):
    res = client.delete("/api/notes/fake-id-000", headers=auth_headers)
    assert res.status_code == 404

def test_unauthorized_access():
    assert client.get("/api/notes").status_code == 401

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
