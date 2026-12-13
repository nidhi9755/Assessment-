def test_register_creates_regular_user_without_exposing_password_hash(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "person@example.com", "password": "StrongPass123!"},
    )

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "person@example.com"
    assert body["role"] == "user"
    assert "password" not in body
    assert "password_hash" not in body


def test_register_rejects_duplicate_email(client, registered_user):
    response = client.post(
        "/api/auth/register",
        json={"email": registered_user["email"], "password": "AnotherPass123!"},
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "An account with this email already exists."


def test_login_returns_bearer_access_token(client, registered_user):
    response = client.post("/api/auth/login", json=registered_user)

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert isinstance(response.json()["access_token"], str)
    assert response.json()["access_token"]


def test_login_rejects_invalid_password(client, registered_user):
    response = client.post(
        "/api/auth/login",
        json={"email": registered_user["email"], "password": "WrongPassword123!"},
    )

    assert response.status_code == 401


def test_current_user_endpoint_requires_valid_jwt(client, registered_user):
    anonymous = client.get("/api/auth/me")
    assert anonymous.status_code == 401

    login = client.post("/api/auth/login", json=registered_user)
    token = login.json()["access_token"]
    authenticated = client.get(
        "/api/auth/me", headers={"Authorization": f"Bearer {token}"}
    )

    assert authenticated.status_code == 200
    assert authenticated.json()["email"] == registered_user["email"]


def test_public_registration_cannot_assign_admin_role(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "self-promote@example.com", "password": "StrongPass123!", "role": "admin"},
    )
    assert response.status_code == 201
    assert response.json()["role"] == "user"
