"""Provision an administrator from environment variables; never expose public role escalation."""
import os

from sqlalchemy import select

from app.core.security import hash_password
from app.db import Base, SessionLocal, engine
from app.models import User


def main() -> None:
    email = os.getenv("ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("ADMIN_PASSWORD", "")
    if not email or len(password) < 12:
        raise SystemExit("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).")

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        existing = db.scalar(select(User).where(User.email == email))
        if existing:
            existing.role = "admin"
            existing.password_hash = hash_password(password)
        else:
            db.add(User(email=email, password_hash=hash_password(password), role="admin"))
        db.commit()
    print(f"Administrator provisioned: {email}")


if __name__ == "__main__":
    main()
