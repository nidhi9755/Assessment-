# Event Ticket Booking System — Architecture

## 1. Goals and constraints

Implement the Incubyte TDD Kata as a full-stack single-page application. The assessment PDF is the source of truth. The selected implementation stack is React + JavaScript + Tailwind CSS, Python + FastAPI, SQLAlchemy + Alembic, and PostgreSQL for the target deployment database.

The current execution environment has Python 3.13, Node.js 22, npm 10, Git, FastAPI, SQLAlchemy, Alembic, pytest, HTTPX, and SQLite support. PostgreSQL binaries/drivers are not currently available and outbound package access is failing. SQLite may be used only for local test/development fallback if clearly documented; it does not satisfy the chosen PostgreSQL target by itself.

## 2. High-level architecture

- React SPA: pages, reusable UI components, route guards, auth state, and API client.
- FastAPI: versioned REST endpoints, request/response validation, dependency injection, and OpenAPI docs.
- Service layer: event, booking, cancellation, and authorization business workflows.
- Persistence: SQLAlchemy models and repositories, Alembic migrations, PostgreSQL target.
- Tests: pytest + FastAPI TestClient for backend; React Testing Library + Vitest for frontend.

## 3. Backend boundaries

- `app/api`: route handlers for auth, events, and bookings.
- `app/core`: settings, security, token handling, and shared errors.
- `app/db`: engine, session, and database base configuration.
- `app/models`: user, event, and booking persistence models.
- `app/schemas`: Pydantic request and response schemas.
- `app/services`: business workflows and transaction boundaries.
- `tests`: unit and integration tests organized by domain.

## 4. Frontend boundaries

- `src/pages`: login, registration, event dashboard, bookings, and admin pages.
- `src/components`: shared layout, event cards, forms, dialogs, and status UI.
- `src/services`: typed-by-convention API client and endpoint functions.
- `src/auth`: authentication state and protected-route behavior.
- `src/routes`: application route configuration.

## 5. Data model (initial)

- User: id, email (unique), password_hash, role, created_at.
- Event: id, event_code (unique), name, venue, category, starts_at (timezone-aware), ticket_price, available_seats, created_at, updated_at.
- Booking: id, user_id, event_id, tickets, unit_price_at_booking, total_price, booked_at, status.

Foreign keys and database uniqueness/check constraints will enforce invariants where supported. Monetary values will use fixed-precision decimal types, not binary floating point.

## 6. Booking correctness and concurrency

Booking and cancellation are transactional operations. The implementation must prevent overselling under concurrent requests using an atomic conditional seat update or an appropriate row lock/transaction strategy supported by the selected database. A booking is created only if the event is in the future and sufficient seats remain. The booking snapshots the unit ticket price and total at booking time. Cancellation verifies ownership and event start time, transitions only `confirmed` to `cancelled`, and restores seats exactly once in the same transaction.

## 7. Authentication and authorization

Passwords are stored only as secure hashes. Login issues expiring JWT access tokens. Protected routes validate token signature and expiry. Admin-only event mutations and seat additions enforce role authorization on the backend; frontend visibility is not a security boundary.

## 8. Ambiguities and explicit assumptions

- The PDF specifies event search by name, venue, category, date range, and price range; endpoint query parameter names and exact matching semantics are implementation decisions and will be documented in the API.
- The PDF does not prescribe registration role assignment. Public registration will create regular users; an administrator will be provisioned through a documented secure setup mechanism, not a public role field.
- The PDF does not prescribe timezone policy. Store timezone-aware timestamps as UTC using a SQLAlchemy UTC type decorator; normalize incoming ISO-8601 timestamps with offsets before persistence and compare instants consistently.
- The PDF does not prescribe deletion behavior for events with bookings. Prefer preventing destructive deletion when confirmed bookings exist and return a clear conflict response, unless a different behavior is required by evaluation.
- The PDF does not prescribe whether a user can cancel after a booking but before the event starts; it explicitly permits cancellation before the event starts, so that rule will be followed.

## 9. Quality gates

- Tests are written and observed failing before implementing each meaningful backend behavior.
- Refactors are followed by regression tests.
- No test result, coverage number, commit, deployment, or screenshot is reported unless actually produced and verified.
- Every AI-assisted commit must include the co-author trailer required by the assessment, using an actual valid tool identity.
- Prompt history must preserve original conversations. This workspace cannot manufacture missing exports; any unavailable export will be disclosed rather than reconstructed as an original.
