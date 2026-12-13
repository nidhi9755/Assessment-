import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.events import router as events_router
from app.api.bookings import router as bookings_router
from app.db import Base, engine
from app import models  # noqa: F401 — registers ORM metadata


def create_app() -> FastAPI:
    application = FastAPI(
        title="Event Ticket Booking API",
        version="1.0.0",
        description="REST API for event discovery and ticket booking.",
    )
    configured_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    application.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in configured_origins.split(",") if origin.strip()],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["Authorization", "Content-Type"],
    )
    application.include_router(auth_router)
    application.include_router(events_router)
    application.include_router(bookings_router)

    @application.get("/health", tags=["Health"])
    def health():
        return {"status": "ok"}

    return application


app = create_app()
