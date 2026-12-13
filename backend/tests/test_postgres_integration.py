from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import os
from threading import Barrier
from uuid import uuid4

import pytest
from sqlalchemy import create_engine, func, select
from sqlalchemy.orm import sessionmaker

from app.db import Base
from app.models import Booking, Event, User
from app.services.bookings import (
    BookingStateError,
    InsufficientSeatsError,
    book_tickets,
    cancel_booking,
)


@pytest.fixture(scope="module")
def postgres_sessions():
    url = os.getenv("TEST_POSTGRES_URL")
    if not url:
        pytest.skip("TEST_POSTGRES_URL is not configured")

    engine = create_engine(url, pool_pre_ping=True)
    Base.metadata.create_all(engine)
    factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    yield factory
    Base.metadata.drop_all(engine)
    engine.dispose()


def seed_event_and_users(factory, seats):
    suffix = uuid4().hex
    with factory() as db:
        users = [
            User(email=f"buyer-{suffix}-{index}@example.test", password_hash="not-used", role="user")
            for index in range(2)
        ]
        event = Event(
            event_code=f"PG-{suffix[:20]}".upper(),
            name="PostgreSQL concurrency verification",
            venue="Integration Test Venue",
            category="test",
            starts_at=datetime.now(timezone.utc) + timedelta(days=3),
            ticket_price=Decimal("250.00"),
            available_seats=seats,
        )
        db.add_all([*users, event])
        db.commit()
        return event.id, [user.id for user in users]


def test_simultaneous_last_seat_bookings_never_oversell(postgres_sessions):
    event_id, user_ids = seed_event_and_users(postgres_sessions, seats=1)
    barrier = Barrier(2)

    def attempt(user_id):
        with postgres_sessions() as db:
            barrier.wait(timeout=10)
            try:
                book_tickets(db, event_id=event_id, user_id=user_id, tickets=1)
                return "confirmed"
            except InsufficientSeatsError:
                return "sold_out"

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(attempt, user_ids))

    assert results.count("confirmed") == 1
    assert results.count("sold_out") == 1

    with postgres_sessions() as db:
        event = db.get(Event, event_id)
        confirmed = db.scalar(
            select(func.count(Booking.id)).where(
                Booking.event_id == event_id,
                Booking.status == "confirmed",
            )
        )
        assert event.available_seats == 0
        assert event.available_seats >= 0
        assert confirmed == 1


def test_simultaneous_cancellations_restore_seats_only_once(postgres_sessions):
    event_id, user_ids = seed_event_and_users(postgres_sessions, seats=5)
    user_id = user_ids[0]

    with postgres_sessions() as db:
        booking = book_tickets(db, event_id=event_id, user_id=user_id, tickets=2)
        booking_id = booking.id

    barrier = Barrier(2)

    def attempt_cancel():
        with postgres_sessions() as db:
            barrier.wait(timeout=10)
            try:
                cancel_booking(db, booking_id=booking_id, user_id=user_id)
                return "cancelled"
            except BookingStateError:
                return "already_cancelled"

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(lambda _: attempt_cancel(), range(2)))

    assert results.count("cancelled") == 1
    assert results.count("already_cancelled") == 1

    with postgres_sessions() as db:
        booking = db.get(Booking, booking_id)
        event = db.get(Event, event_id)
        assert booking.status == "cancelled"
        assert event.available_seats == 5


def test_cancellation_rolls_back_status_and_seats_when_seat_restore_fails(
    postgres_sessions, monkeypatch
):
    event_id, user_ids = seed_event_and_users(postgres_sessions, seats=5)
    user_id = user_ids[0]

    with postgres_sessions() as db:
        booking = book_tickets(db, event_id=event_id, user_id=user_id, tickets=2)
        booking_id = booking.id

    with postgres_sessions() as db:
        original_execute = db.execute
        calls = 0

        def fail_on_seat_restore(statement, *args, **kwargs):
            nonlocal calls
            calls += 1
            if calls == 2:
                raise RuntimeError("Simulated seat-restoration database failure")
            return original_execute(statement, *args, **kwargs)

        monkeypatch.setattr(db, "execute", fail_on_seat_restore)
        with pytest.raises(RuntimeError, match="Simulated seat-restoration"):
            cancel_booking(db, booking_id=booking_id, user_id=user_id)

    with postgres_sessions() as db:
        booking = db.get(Booking, booking_id)
        event = db.get(Event, event_id)
        assert booking.status == "confirmed"
        assert event.available_seats == 3
