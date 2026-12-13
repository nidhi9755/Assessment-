from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db import get_db
from app.models import Booking, Event, User
from app.schemas import AddSeatsRequest, EventCreate, EventResponse, EventUpdate

router = APIRouter(prefix="/api/events", tags=["Events"])


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return user


def _event_not_found() -> HTTPException:
    return HTTPException(status_code=404, detail="Event not found.")


@router.post("", response_model=EventResponse, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    event = Event(**payload.model_dump())
    db.add(event)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An event with this event code already exists.")
    db.refresh(event)
    return event


@router.get("", response_model=list[EventResponse])
def list_upcoming_events(
    db: Session = Depends(get_db), _user: User = Depends(get_current_user)
):
    now = datetime.now(timezone.utc)
    return list(db.scalars(select(Event).where(Event.starts_at > now).order_by(Event.starts_at)))


@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: Decimal | None = Query(default=None, ge=0),
    max_price: Decimal | None = Query(default=None, ge=0),
    db: Session = Depends(get_db),
    _user: User = Depends(get_current_user),
):
    for date_value in (start_date, end_date):
        if date_value is not None and (date_value.tzinfo is None or date_value.utcoffset() is None):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Search date filters must include a timezone offset.",
            )
    if start_date is not None:
        start_date = start_date.astimezone(timezone.utc)
    if end_date is not None:
        end_date = end_date.astimezone(timezone.utc)
    if start_date is not None and end_date is not None and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="start_date must be earlier than or equal to end_date.",
        )
    now = datetime.now(timezone.utc)
    statement = select(Event).where(Event.starts_at > now)
    if name:
        statement = statement.where(Event.name.ilike(f"%{name.strip()}%"))
    if venue:
        statement = statement.where(Event.venue.ilike(f"%{venue.strip()}%"))
    if category:
        statement = statement.where(Event.category.ilike(category.strip()))
    if start_date:
        statement = statement.where(Event.starts_at >= start_date)
    if end_date:
        statement = statement.where(Event.starts_at <= end_date)
    if min_price is not None:
        statement = statement.where(Event.ticket_price >= min_price)
    if max_price is not None:
        statement = statement.where(Event.ticket_price <= max_price)
    return list(db.scalars(statement.order_by(Event.starts_at)))


@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    payload: EventUpdate,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    event = db.get(Event, event_id)
    if event is None:
        raise _event_not_found()
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(event, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An event with this event code already exists.")
    db.refresh(event)
    return event


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    event = db.get(Event, event_id)
    if event is None:
        raise _event_not_found()
    existing_booking = db.scalar(select(Booking.id).where(Booking.event_id == event_id).limit(1))
    if existing_booking is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An event with booking records cannot be deleted.",
        )
    db.delete(event)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    event = db.get(Event, event_id)
    if event is None:
        raise _event_not_found()
    event.available_seats += payload.seats
    db.commit()
    db.refresh(event)
    return event
