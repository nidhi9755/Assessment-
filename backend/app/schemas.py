from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    role: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

from datetime import datetime, timezone
from decimal import Decimal
from pydantic import field_validator, model_validator


class EventCreate(BaseModel):
    event_code: str = Field(min_length=2, max_length=64)
    name: str = Field(min_length=2, max_length=200)
    venue: str = Field(min_length=2, max_length=200)
    category: str = Field(min_length=2, max_length=64)
    starts_at: datetime
    ticket_price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    available_seats: int = Field(ge=0, strict=True)

    @field_validator("event_code")
    @classmethod
    def normalize_event_code(cls, value: str) -> str:
        return value.strip().upper()

    @field_validator("starts_at")
    @classmethod
    def require_timezone(cls, value: datetime) -> datetime:
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("starts_at must include a timezone offset")
        return value.astimezone(timezone.utc)


class EventUpdate(BaseModel):
    event_code: str | None = Field(default=None, min_length=2, max_length=64)
    name: str | None = Field(default=None, min_length=2, max_length=200)
    venue: str | None = Field(default=None, min_length=2, max_length=200)
    category: str | None = Field(default=None, min_length=2, max_length=64)
    starts_at: datetime | None = None
    ticket_price: Decimal | None = Field(default=None, gt=0, max_digits=10, decimal_places=2)

    @field_validator("event_code")
    @classmethod
    def normalize_updated_event_code(cls, value: str | None) -> str | None:
        return value.strip().upper() if value is not None else value

    @field_validator("starts_at")
    @classmethod
    def require_timezone_when_provided(cls, value: datetime | None) -> datetime | None:
        if value is not None and (value.tzinfo is None or value.utcoffset() is None):
            raise ValueError("starts_at must include a timezone offset")
        return value.astimezone(timezone.utc) if value is not None else value

    @model_validator(mode="before")
    @classmethod
    def reject_explicit_nulls(cls, value):
        if isinstance(value, dict) and any(item is None for item in value.values()):
            raise ValueError("Event update fields cannot be null")
        return value


class EventResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    ticket_price: Decimal
    available_seats: int


class AddSeatsRequest(BaseModel):
    seats: int = Field(ge=1, strict=True)


class BookTicketsRequest(BaseModel):
    tickets: int = Field(ge=1, strict=True)


class EventSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    venue: str
    starts_at: datetime


class BookingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    event_id: int
    tickets: int
    unit_price_at_booking: Decimal
    total_price: Decimal
    booked_at: datetime
    status: str
    event: EventSummary
