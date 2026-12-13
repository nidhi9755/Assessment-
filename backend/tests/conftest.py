import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import create_app


@pytest.fixture()
def client():
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    application = create_app()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    application.dependency_overrides[get_db] = override_get_db
    application.state.test_engine = engine
    application.state.session_factory = TestingSessionLocal
    with TestClient(application) as test_client:
        yield test_client
    engine.dispose()


@pytest.fixture()
def registered_user(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "nidhi@example.com", "password": "StrongPass123!"},
    )
    assert response.status_code == 201
    return {"email": "nidhi@example.com", "password": "StrongPass123!"}
