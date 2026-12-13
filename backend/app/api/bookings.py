from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db import get_db
from app.models import Booking, User
from app.schemas import BookTicketsRequest, BookingResponse
from app.services.bookings import (
    BookingNotFoundError,
    BookingOwnershipError,
    BookingStateError,
    EventNotBookableError,
    InsufficientSeatsError,
    book_tickets,
    cancel_booking,
)

router = APIRouter(tags=["Bookings"])


@router.post(
    "/api/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_booking(
    event_id: int,
    payload: BookTicketsRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return book_tickets(db, event_id=event_id, user_id=user.id, tickets=payload.tickets)
    except BookingNotFoundError:
        raise HTTPException(status_code=404, detail="Event not found.")
    except EventNotBookableError:
        raise HTTPException(status_code=409, detail="Past events cannot be booked.")
    except InsufficientSeatsError:
        raise HTTPException(status_code=409, detail="Not enough seats are available.")


@router.get("/api/bookings/me", response_model=list[BookingResponse])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return list(
        db.scalars(
            select(Booking).where(Booking.user_id == user.id).order_by(Booking.booked_at.desc())
        )
    )


@router.post("/api/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_my_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        return cancel_booking(db, booking_id=booking_id, user_id=user.id)
    except BookingNotFoundError:
        raise HTTPException(status_code=404, detail="Booking not found.")
    except BookingOwnershipError:
        raise HTTPException(status_code=403, detail="You can only cancel your own bookings.")
    except EventNotBookableError:
        raise HTTPException(status_code=409, detail="A booking cannot be cancelled after the event starts.")
    except BookingStateError:
        raise HTTPException(status_code=409, detail="This booking has already been cancelled.")
