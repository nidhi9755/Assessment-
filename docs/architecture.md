# Gather — System Architecture

## 1. Purpose and technology

Gather is a full-stack event discovery and ticket-booking application for the Incubyte assessment.

- **Frontend:** React 18, JavaScript, Vite, React Router, Tailwind CSS, HTML5 and CSS3.
- **Backend:** Python, FastAPI and Pydantic.
- **Persistence:** SQLAlchemy ORM and Alembic migrations. PostgreSQL is used by the CI integration job; SQLite is used by isolated backend tests and can be used as a local file-backed fallback.
- **Authentication:** Argon2 password hashing and expiring JWT bearer tokens.
- **Testing:** Pytest/FastAPI TestClient, Vitest and React Testing Library.

## 2. High-level architecture

- React SPA renders authentication, event discovery, booking history and administrator pages.
- A centralized frontend API client sends JSON requests and bearer tokens to FastAPI.
- FastAPI routers validate request payloads and enforce authentication/authorization dependencies.
- Service functions own authentication and booking business workflows.
- SQLAlchemy models represent users, events and bookings; Alembic owns schema migrations.
- GitHub Actions verifies backend tests, PostgreSQL migration/integration tests, frontend tests and the production build.

## 3. Backend boundaries

- `backend/app/api/`: authentication, event and booking route handlers.
- `backend/app/core/`: JWT/password security and authenticated-user dependencies.
- `backend/app/db/`: SQLAlchemy engine/session/base and UTC datetime type.
- `backend/app/services/`: user registration/login and booking/cancellation transaction logic.
- `backend/app/models.py`: User, Event and Booking models.
- `backend/app/schemas.py`: Pydantic request and response schemas.
- `backend/alembic/`: migration environment and schema revisions.
- `backend/tests/`: SQLite-backed API tests and PostgreSQL-specific integration tests.

## 4. Frontend boundaries

- `frontend/src/pages/`: login, registration, event discovery, bookings and administrator workspace.
- `frontend/src/components/`: shared app shell, event card and protected-route handling.
- `frontend/src/auth/`: authentication context, token persistence and current-user loading.
- `frontend/src/api/`: centralized API request helpers and endpoint wrappers.
- `frontend/src/test/`: Vitest setup.

The admin page supports creating events, editing event code/name/venue/category/date-time/price, adding seats, and deleting eligible events. The event list shown in the admin workspace is the upcoming-event list returned by the current API.

## 5. Data model

- **User:** integer ID, unique email, password hash, role and creation timestamp.
- **Event:** integer ID, unique event code, name, venue, category, timezone-aware start time, fixed-precision ticket price, available seat count, creation and update timestamps.
- **Booking:** integer ID, user/event foreign keys, whole-number ticket quantity, purchase-time unit price, total price, booking timestamp and status.

Database constraints enforce unique user emails and event codes, positive event prices, non-negative seat inventory, positive booking quantity and non-negative booking totals. Foreign keys restrict deletion where booking history exists.

## 6. Booking and cancellation transaction boundaries

### Booking

1. The service performs a conditional SQL update that decrements seats only when the event exists, has not started and has enough seats.
2. If no row is updated, the service distinguishes a missing event, a past event and insufficient seats.
3. The service records the booking and purchase-time price in the same transaction.
4. Any exception rolls back the transaction.

### Cancellation

1. The service loads the booking and checks existence, ownership, event start time and confirmed status.
2. A conditional update transitions only a confirmed booking to cancelled.
3. The event seat count is restored in the same transaction.
4. Any exception rolls back both changes.

The CI PostgreSQL integration suite tests two simultaneous attempts for the final seat and injects a failure during seat restoration to verify rollback.

## 7. Authentication and authorization

- Passwords are stored as Argon2 hashes.
- Login returns a signed JWT with an expiry.
- Protected requests validate the JWT and load the user from the database.
- Admin route dependencies check the database-backed user role.
- Public registration always assigns the regular-user role.
- Administrator provisioning is performed through an environment-driven script, not a public role-selection field.

## 8. Configuration and security assumptions

- `DATABASE_URL`, `JWT_SECRET`, `ACCESS_TOKEN_MINUTES`, `APP_ENV` and `CORS_ORIGINS` are environment-configurable.
- `.env` files are ignored by Git; only placeholder examples are committed.
- The default JWT secret is for local development only; production mode rejects that default.
- CORS uses an explicit configured origin list.
- Browser access tokens are currently stored in localStorage. This is a known XSS exposure trade-off and should be reconsidered for a production deployment.
- Rate limiting, a CSP/security-header policy and external vulnerability scanning are not currently part of the verified implementation.

## 9. Important assumptions and limitations

- Public registration creates regular users; administrators are provisioned out of band.
- Event timestamps must include timezone offsets and are normalized to UTC.
- Events with booking records cannot be deleted; the API returns a conflict to preserve booking history.
- The assessment does not prescribe an event-deletion policy when bookings exist; preventing deletion is the documented assumption.
- The CI workflow verifies automated tests and a production frontend build. A full real-browser end-to-end journey and deployment have not been independently verified.
- The historical repository does not preserve a complete Red-Green-Refactor commit sequence for every feature. The developer's retrospective statement and the newly captured admin-edit Red-Green cycle are documented separately.
