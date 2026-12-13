from datetime import datetime, timezone
from decimal import Decimal

from sqlalchemy import update
from sqlalchemy.orm import Session

from app.models import Booking, Event


class BookingNotFoundError(Exception):
    pass


class EventNotBookableError(Exception):
    pass


class InsufficientSeatsError(Exception):
    pass


class BookingOwnershipError(Exception):
    pass


class BookingStateError(Exception):
    pass


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def book_tickets(db: Session, *, event_id: int, user_id: int, tickets: int) -> Booking:
    now = datetime.now(timezone.utc)
    try:
        # One conditional UPDATE is the seat-allocation gate. The database serializes
        # competing updates to the same event row, preventing overselling.
        result = db.execute(
            update(Event)
            .where(
                Event.id == event_id,
                Event.starts_at > now,
                Event.available_seats >= tickets,
            )
            .values(available_seats=Event.available_seats - tickets)
            .execution_options(synchronize_session=False)
        )
        if result.rowcount != 1:
            event = db.get(Event, event_id)
            if event is None:
                raise BookingNotFoundError
            if _as_utc(event.starts_at) <= now:
                raise EventNotBookableError
            raise InsufficientSeatsError

        event = db.get(Event, event_id)
        unit_price = Decimal(event.ticket_price)
        booking = Booking(
            user_id=user_id,
            event_id=event_id,
            tickets=tickets,
            unit_price_at_booking=unit_price,
            total_price=(unit_price * tickets).quantize(Decimal("0.01")),
            booked_at=now,
            status="confirmed",
        )
        db.add(booking)
        db.commit()
        db.refresh(booking)
        return booking
    except Exception:
        db.rollback()
        raise


def cancel_booking(db: Session, *, booking_id: int, user_id: int) -> Booking:
    now = datetime.now(timezone.utc)
    try:
        booking = db.get(Booking, booking_id)
        if booking is None:
            raise BookingNotFoundError
        if booking.user_id != user_id:
            raise BookingOwnershipError
        event = db.get(Event, booking.event_id)
        if event is None:
            raise BookingNotFoundError
        if _as_utc(event.starts_at) <= now:
            raise EventNotBookableError
        if booking.status != "confirmed":
            raise BookingStateError

        # Conditional status transition makes repeated/concurrent cancellation idempotent.
        transition = db.execute(
            update(Booking)
            .where(
                Booking.id == booking_id,
                Booking.user_id == user_id,
                Booking.status == "confirmed",
            )
            .values(status="cancelled")
            .execution_options(synchronize_session=False)
        )
        if transition.rowcount != 1:
            raise BookingStateError
        db.execute(
            update(Event)
            .where(Event.id == event.id)
            .values(available_seats=Event.available_seats + booking.tickets)
            .execution_options(synchronize_session=False)
        )
        db.commit()
        db.refresh(booking)
        return booking
    except Exception:
        db.rollback()
        raise
