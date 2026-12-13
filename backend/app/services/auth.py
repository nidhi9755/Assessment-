from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password, create_access_token
from app.models import User


class DuplicateEmailError(Exception):
    pass


class InvalidCredentialsError(Exception):
    pass


def register_user(db: Session, *, email: str, password: str) -> User:
    normalized_email = email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing:
        raise DuplicateEmailError
    user = User(email=normalized_email, password_hash=hash_password(password), role="user")
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise DuplicateEmailError
    db.refresh(user)
    return user


def authenticate_user(db: Session, *, email: str, password: str) -> tuple[User, str]:
    normalized_email = email.strip().lower()
    user = db.scalar(select(User).where(User.email == normalized_email))
    if user is None or not verify_password(password, user.password_hash):
        raise InvalidCredentialsError
    return user, create_access_token(subject=str(user.id), role=user.role)
