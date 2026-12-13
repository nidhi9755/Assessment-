from datetime import datetime, timedelta, timezone
from decimal import Decimal

from app.core.security import create_access_token, hash_password
from app.models import User


def auth_headers(client, role="admin", email=None):
    email = email or f"{role}@example.com"
    session = client.app.state.session_factory()
    user = User(email=email, password_hash=hash_password("StrongPass123!"), role=role)
    session.add(user)
    session.commit()
    session.refresh(user)
    token = create_access_token(subject=str(user.id), role=user.role)
    session.close()
    return {"Authorization": f"Bearer {token}"}


def event_payload(**overrides):
    payload = {
        "event_code": "MUSIC-2027-01",
        "name": "Winter Music Festival",
        "venue": "Bhopal Arena",
        "category": "concert",
        "starts_at": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
        "ticket_price": "499.00",
        "available_seats": 100,
    }
    payload.update(overrides)
    return payload


def test_admin_can_create_event(client):
    response = client.post(
        "/api/events", json=event_payload(), headers=auth_headers(client)
    )

    assert response.status_code == 201
    body = response.json()
    assert body["event_code"] == "MUSIC-2027-01"
    assert body["available_seats"] == 100
    assert Decimal(body["ticket_price"]) == Decimal("499.00")


def test_regular_user_cannot_create_event(client):
    response = client.post(
        "/api/events", json=event_payload(), headers=auth_headers(client, role="user")
    )

    assert response.status_code == 403


def test_event_code_must_be_unique(client):
    headers = auth_headers(client)
    first = client.post("/api/events", json=event_payload(), headers=headers)
    assert first.status_code == 201

    duplicate = client.post(
        "/api/events",
        json=event_payload(name="Another Festival"),
        headers=headers,
    )
    assert duplicate.status_code == 409


def test_event_listing_returns_only_upcoming_events(client):
    headers = auth_headers(client)
    future = client.post("/api/events", json=event_payload(), headers=headers)
    past = client.post(
        "/api/events",
        json=event_payload(
            event_code="PAST-2020",
            starts_at=(datetime.now(timezone.utc) - timedelta(days=2)).isoformat(),
        ),
        headers=headers,
    )
    assert future.status_code == 201
    assert past.status_code == 201

    response = client.get("/api/events", headers=headers)
    assert response.status_code == 200
    codes = {event["event_code"] for event in response.json()}
    assert "MUSIC-2027-01" in codes
    assert "PAST-2020" not in codes


def test_event_search_filters_by_category_and_price(client):
    headers = auth_headers(client)
    client.post("/api/events", json=event_payload(), headers=headers)
    client.post(
        "/api/events",
        json=event_payload(
            event_code="SPORT-2027",
            name="City Football Cup",
            category="sports",
            ticket_price="799.00",
        ),
        headers=headers,
    )

    response = client.get(
        "/api/events/search", params={"category": "concert", "max_price": "500"}, headers=headers
    )
    assert response.status_code == 200
    assert [item["event_code"] for item in response.json()] == ["MUSIC-2027-01"]


def test_admin_can_add_seats(client):
    headers = auth_headers(client)
    created = client.post("/api/events", json=event_payload(), headers=headers)
    event_id = created.json()["id"]

    response = client.post(
        f"/api/events/{event_id}/add-seats", json={"seats": 25}, headers=headers
    )
    assert response.status_code == 200
    assert response.json()["available_seats"] == 125


def test_event_update_rejects_duplicate_event_code(client):
    headers = auth_headers(client)
    first = client.post("/api/events", json=event_payload(), headers=headers)
    second = client.post(
        "/api/events",
        json=event_payload(event_code="MUSIC-OTHER", name="Second Festival"),
        headers=headers,
    )
    assert first.status_code == 201
    assert second.status_code == 201

    response = client.put(
        f"/api/events/{second.json()['id']}",
        json={"event_code": "MUSIC-2027-01"},
        headers=headers,
    )
    assert response.status_code == 409


def test_admin_can_update_and_delete_event(client):
    headers = auth_headers(client)
    created = client.post("/api/events", json=event_payload(), headers=headers)
    event_id = created.json()["id"]

    updated = client.put(
        f"/api/events/{event_id}", json={"name": "Updated Music Festival"}, headers=headers
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Updated Music Festival"

    deleted = client.delete(f"/api/events/{event_id}", headers=headers)
    assert deleted.status_code == 204


def test_event_routes_require_authentication(client):
    assert client.get("/api/events").status_code == 401
    assert client.get("/api/events/search").status_code == 401


def test_regular_user_cannot_add_seats(client):
    admin = auth_headers(client)
    user = auth_headers(client, role="user", email="seat-user@example.com")
    created = client.post("/api/events", json=event_payload(), headers=admin)
    response = client.post(
        f"/api/events/{created.json()['id']}/add-seats",
        json={"seats": 10},
        headers=user,
    )
    assert response.status_code == 403


def test_event_codes_are_normalized_before_storage(client):
    headers = auth_headers(client)
    response = client.post(
        "/api/events", json=event_payload(event_code="  music-lower  "), headers=headers
    )
    assert response.status_code == 201
    assert response.json()["event_code"] == "MUSIC-LOWER"


def test_event_update_rejects_explicit_null_values(client):
    headers = auth_headers(client)
    created = client.post("/api/events", json=event_payload(), headers=headers)
    response = client.put(
        f"/api/events/{created.json()['id']}", json={"name": None}, headers=headers
    )
    assert response.status_code == 422


def test_search_rejects_naive_date_filters(client):
    headers = auth_headers(client)
    response = client.get(
        "/api/events/search",
        params={"start_date": "2027-01-01T00:00:00"},
        headers=headers,
    )
    assert response.status_code == 422


def test_event_search_supports_name_venue_and_timezone_date_range(client):
    headers = auth_headers(client)
    created = client.post(
        "/api/events",
        json=event_payload(name="Bhopal Jazz Evening", venue="Central Auditorium"),
        headers=headers,
    )
    assert created.status_code == 201
    start = (datetime.now(timezone.utc) + timedelta(days=20)).isoformat()
    end = (datetime.now(timezone.utc) + timedelta(days=40)).isoformat()
    response = client.get(
        "/api/events/search",
        params={"name": "Jazz", "venue": "Central", "start_date": start, "end_date": end},
        headers=headers,
    )
    assert response.status_code == 200
    assert [item["id"] for item in response.json()] == [created.json()["id"]]


def test_event_timestamps_are_normalized_to_utc(client):
    from datetime import datetime, timedelta, timezone

    headers = auth_headers(client)
    local_offset = timezone(timedelta(hours=5, minutes=30))
    starts_at = datetime.now(local_offset) + timedelta(days=45)
    response = client.post(
        "/api/events",
        json=event_payload(starts_at=starts_at.isoformat()),
        headers=headers,
    )
    assert response.status_code == 201
    returned = datetime.fromisoformat(response.json()["starts_at"])
    assert returned.utcoffset() == timedelta(0)
    assert returned == starts_at.astimezone(timezone.utc)
