from datetime import datetime, timedelta, timezone
from decimal import Decimal

from app.core.security import create_access_token, hash_password
from app.models import User


def token_for(client, email, role="user"):
    session = client.app.state.session_factory()
    user = User(email=email, password_hash=hash_password("StrongPass123!"), role=role)
    session.add(user)
    session.commit()
    session.refresh(user)
    token = create_access_token(subject=str(user.id), role=role)
    session.close()
    return {"Authorization": f"Bearer {token}"}


def create_event(client, admin_headers, *, seats=5, price="250.00", starts_in_days=30):
    payload = {
        "event_code": f"EVT-{seats}-{price}-{starts_in_days}",
        "name": "Test Live Concert",
        "venue": "Bhopal Arena",
        "category": "concert",
        "starts_at": (datetime.now(timezone.utc) + timedelta(days=starts_in_days)).isoformat(),
        "ticket_price": price,
        "available_seats": seats,
    }
    response = client.post("/api/events", json=payload, headers=admin_headers)
    assert response.status_code == 201, response.text
    return response.json()


def setup_booking(client, *, seats=5, price="250.00", starts_in_days=30):
    admin = token_for(client, "admin-booking@example.com", "admin")
    user = token_for(client, "buyer@example.com")
    event = create_event(client, admin, seats=seats, price=price, starts_in_days=starts_in_days)
    return event, user, admin


def test_user_can_book_tickets_and_view_own_booking(client):
    event, user, _ = setup_booking(client, seats=5)
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user)

    assert booked.status_code == 201
    booking = booked.json()
    assert booking["tickets"] == 2
    assert Decimal(booking["total_price"]) == Decimal("500.00")
    assert booking["status"] == "confirmed"

    listing = client.get("/api/bookings/me", headers=user)
    assert listing.status_code == 200
    assert len(listing.json()) == 1
    assert listing.json()[0]["id"] == booking["id"]

    events = client.get("/api/events", headers=user).json()
    assert events[0]["available_seats"] == 3


def test_invalid_ticket_quantity_does_not_change_seats(client):
    event, user, _ = setup_booking(client, seats=5)
    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 0}, headers=user)
    assert response.status_code == 422
    current = client.get("/api/events", headers=user).json()[0]
    assert current["available_seats"] == 5


def test_booking_more_than_available_seats_is_rejected_without_changing_seats(client):
    event, user, _ = setup_booking(client, seats=2)
    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 3}, headers=user)
    assert response.status_code == 409
    current = client.get("/api/events", headers=user).json()[0]
    assert current["available_seats"] == 2


def test_past_event_cannot_be_booked(client):
    event, user, _ = setup_booking(client, seats=5, starts_in_days=-1)
    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user)
    assert response.status_code == 409
    assert "past" in response.json()["detail"].lower()


def test_booking_keeps_price_at_time_of_purchase(client):
    event, user, admin = setup_booking(client, seats=5, price="250.00")
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user)
    assert booked.status_code == 201

    updated = client.put(
        f"/api/events/{event['id']}",
        json={"ticket_price": "400.00"},
        headers=admin,
    )
    assert updated.status_code == 200
    history = client.get("/api/bookings/me", headers=user).json()[0]
    assert Decimal(history["unit_price_at_booking"]) == Decimal("250.00")
    assert Decimal(history["total_price"]) == Decimal("500.00")


def test_only_booking_owner_can_cancel(client):
    event, user, _ = setup_booking(client, seats=5)
    other_user = token_for(client, "another-buyer@example.com")
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user)
    booking_id = booked.json()["id"]

    response = client.post(f"/api/bookings/{booking_id}/cancel", headers=other_user)
    assert response.status_code == 403


def test_cancellation_restores_seats_and_cannot_be_repeated(client):
    event, user, _ = setup_booking(client, seats=5)
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 2}, headers=user)
    booking_id = booked.json()["id"]

    cancelled = client.post(f"/api/bookings/{booking_id}/cancel", headers=user)
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "cancelled"
    current = client.get("/api/events", headers=user).json()[0]
    assert current["available_seats"] == 5

    repeated = client.post(f"/api/bookings/{booking_id}/cancel", headers=user)
    assert repeated.status_code == 409
    current = client.get("/api/events", headers=user).json()[0]
    assert current["available_seats"] == 5


def test_cancellation_is_not_allowed_after_event_starts(client):
    event, user, _ = setup_booking(client, seats=5, starts_in_days=1)
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user)
    assert booked.status_code == 201
    booking_id = booked.json()["id"]

    # Move the event start into the past after booking to test cancellation eligibility.
    session = client.app.state.session_factory()
    from app.models import Event
    db_event = session.get(Event, event["id"])
    db_event.starts_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    session.commit()
    session.close()

    cancelled = client.post(f"/api/bookings/{booking_id}/cancel", headers=user)
    assert cancelled.status_code == 409
    assert "after the event starts" in cancelled.json()["detail"]


def test_competing_bookings_cannot_oversell_last_seat(client):
    event, first_user, _ = setup_booking(client, seats=1)
    second_user = token_for(client, "second-buyer@example.com")

    first = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=first_user)
    second = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=second_user)

    assert first.status_code == 201
    assert second.status_code == 409
    remaining = client.get("/api/events", headers=first_user).json()[0]["available_seats"]
    assert remaining == 0


def test_users_only_see_their_own_bookings(client):
    event, first_user, _ = setup_booking(client, seats=5)
    second_user = token_for(client, "private-buyer@example.com")
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=first_user)
    assert booked.status_code == 201

    other_history = client.get("/api/bookings/me", headers=second_user)
    assert other_history.status_code == 200
    assert other_history.json() == []


def test_event_with_booking_records_cannot_be_deleted(client):
    event, user, admin = setup_booking(client, seats=5)
    booked = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user)
    assert booked.status_code == 201

    deleted = client.delete(f"/api/events/{event['id']}", headers=admin)
    assert deleted.status_code == 409


def test_fractional_ticket_quantity_is_rejected(client):
    event, user, _ = setup_booking(client, seats=5)
    response = client.post(
        f"/api/events/{event['id']}/book", json={"tickets": 1.5}, headers=user
    )
    assert response.status_code == 422
    current = client.get("/api/events", headers=user).json()[0]
    assert current["available_seats"] == 5
