import os

os.environ.setdefault("DATABASE_URL", "sqlite:///./pytest-taskmanager.db")
os.environ.setdefault("JWT_SECRET_KEY", "test-only-secret-key-that-is-long-enough")

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_tasks_require_authentication():
    response = client.get("/api/tasks")
    assert response.status_code == 401
