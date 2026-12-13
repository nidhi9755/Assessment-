# Gather - Event Ticket Booking System

A full-stack event discovery and ticket-booking application built for the Incubyte TDD assessment. The assessment PDF is the source of truth; the requirement map is in [`docs/requirement-traceability.md`](docs/requirement-traceability.md), and the architecture/assumptions are in [`docs/architecture.md`](docs/architecture.md).

> **Current status:** Backend authentication, event management, booking, and cancellation are implemented. Backend tests: 33 passed (1 warning) on SQLite. Frontend: 6 tests passed and production build succeeded. PostgreSQL 17 connectivity, initial Alembic migration, and expected tables were verified. Manual registration, login, admin event creation, booking, booking history, cancellation, and seat restoration were exercised. A true concurrent PostgreSQL integration test remains outstanding. Verification screenshots are available in `screenshots/`. The original AI conversation export and final Git submission remain pending. See [`reports/test-report.md`](reports/test-report.md).

## Features

- Email/password registration and login with Argon2 password hashing and expiring JWT access tokens.
- Regular-user and administrator authorization.
- Admin event creation, updates, deletion, and seat additions.
- Upcoming event listing and search by name, venue, category, date range, and price range.
- Ticket booking with quantity validation, atomic seat allocation, and price snapshots.
- User-specific booking history and cancellation with seat restoration.
- React SPA with authentication, event discovery, filters, ticket booking, booking history, and admin workspace.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React 18, JavaScript, React Router, HTML5, CSS3, Tailwind CSS |
| Backend | Python 3.13, FastAPI, Pydantic |
| Persistence | SQLAlchemy 2, Alembic, PostgreSQL target |
| Authentication | Argon2 password hashing, PyJWT |
| Backend tests | Pytest, FastAPI TestClient, HTTPX |
| Frontend tests | Vitest, React Testing Library |

## Repository layout

```text
backend/
  app/
    api/                 # Auth, events, bookings endpoints
    core/                # JWT, password hashing, auth dependencies
    db/                  # SQLAlchemy engine and session dependency
    services/            # Auth and booking business workflows
    models.py            # User, Event, Booking models
    schemas.py           # Pydantic request/response schemas
    main.py              # FastAPI application
  alembic/               # Database migration environment and versions
  tests/                 # Backend integration tests
  .env.example
  requirements.txt
frontend/
  src/
    api/                 # Backend API client
    auth/                # Authentication state
    components/          # Shared UI and route protection
    pages/               # Login, registration, events, bookings, admin
    test/                # Frontend test setup
  package.json
  vite.config.js
  tailwind.config.js
  postcss.config.js
docs/
  architecture.md
  requirement-traceability.md
prompts/
  README.md
  user-provided-master-prompt.md
reports/
  test-report.md
screenshots/
```

## Prerequisites

- Python 3.11+ (developed/tested here on Python 3.13.5).
- Node.js 20+ and npm (developed here on Node 22.16.0/npm 10.9.2).
- PostgreSQL 15+ for the intended persistent database deployment.
- Git.

## Backend setup

From the repository root:

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
```

Create `backend/.env` from `.env.example` and configure a real PostgreSQL database and a long random JWT secret. The `.env` file is ignored by Git and must never be committed. Export the variables in your shell or use your preferred environment loader. Example (macOS/Linux):

```bash
export DATABASE_URL='postgresql+psycopg://event_user:YOUR_PASSWORD@localhost:5432/event_tickets'
export JWT_SECRET='REPLACE_WITH_A_LONG_RANDOM_SECRET'
export APP_ENV=development
export CORS_ORIGINS='http://localhost:5173'
```

Create the database and database user in PostgreSQL, then apply migrations:

```bash
alembic upgrade head
```

Provision an administrator securely. This script reads credentials from environment variables and does not expose a public admin-registration endpoint:

```bash
export ADMIN_EMAIL='admin@example.com'
export ADMIN_PASSWORD='A_LONG_UNIQUE_PASSWORD'
python -m app.scripts_create_admin
```

Start the API:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation is available at `http://127.0.0.1:8000/docs`; health check at `/health`.

## Frontend setup

In a second terminal, from the repository root:

```bash
cd frontend
npm install
```

Optionally create `frontend/.env`:

```bash
VITE_API_BASE_URL=http://localhost:8000
```

Run the development server:

```bash
npm run dev
```

The Vite app runs at `http://localhost:5173`. The backend CORS allowlist must include that origin.

## Test commands

Backend:

```bash
cd backend
PYTHONPATH=. pytest -q
PYTHONPATH=. pytest --cov=app --cov-report=term-missing
```

Frontend (after dependencies are installed):

```bash
cd frontend
npm test
npm run build
```

Backend tests (33 passed, 1 warning) and frontend tests (6 passed) have been executed. The frontend production build also completed successfully. PostgreSQL connectivity and initial migration were verified separately. A concurrent PostgreSQL integration test remains outstanding.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/events` | Admin |
| GET | `/api/events` | Authenticated |
| GET | `/api/events/search` | Authenticated |
| PUT | `/api/events/{id}` | Admin |
| DELETE | `/api/events/{id}` | Admin |
| POST | `/api/events/{id}/add-seats` | Admin |
| POST | `/api/events/{id}/book` | Authenticated user |
| GET | `/api/bookings/me` | Authenticated user |
| POST | `/api/bookings/{id}/cancel` | Booking owner |

Search query parameters: `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, and `max_price`. Date/time inputs must include an ISO-8601 timezone offset.

## Booking correctness

Seat allocation uses a single conditional SQL `UPDATE` requiring the event to be in the future and the available seat count to cover the requested quantity. The booking row is written in the same transaction. Cancellation conditionally changes a confirmed booking to cancelled and restores its seats in the same transaction. The booking stores the unit price and total at purchase time. The current tests cover the rules and sequential last-seat contention; a true concurrent PostgreSQL integration test is still required before production readiness.

## My AI Usage

ChatGPT was used as an AI development assistant for assessment analysis, architecture planning, backend test design, implementation drafts, frontend scaffolding, and debugging. The implementation was verified with 33 passing backend tests (1 warning), 6 passing frontend tests, and a successful frontend production build. Python modules were compiled, PostgreSQL 17 connectivity and the initial Alembic migration were verified, and the expected database tables were inspected. Manual registration, login, admin event creation, booking, booking history, cancellation, and seat restoration workflows were exercised. A true concurrent PostgreSQL integration test remains outstanding.

AI suggestions and generated code must be reviewed by the submitting developer. The developer should be able to explain the data model, JWT flow, role checks, transaction boundaries, atomic seat update, cancellation transition, and frontend API integration during the interview. This project should not be represented as wholly independently authored. Any additional AI use must be added to the original prompt exports and the corresponding Git commit must use the assessment's required AI co-author trailer with a verified identity.

## Assumptions and limitations

- Public registration always creates a regular `user`; admin role is provisioned out-of-band.
- Event timestamps must include a timezone offset and are compared as instants.
- An event with any booking record cannot be deleted; the API returns HTTP 409. This avoids losing booking history.
- The assessment permits persistent databases generally, while the chosen master prompt selects PostgreSQL. The automated backend tests use SQLite. PostgreSQL 17 connectivity, migration, and table creation have been verified separately; automated PostgreSQL integration and concurrent booking verification remain outstanding.
- The assessment does not define an event deletion policy for existing bookings; preventing deletion is the documented assumption.
- Frontend dependencies were installed, 6 frontend tests passed, and the production build succeeded. Manual workflow verification screenshots are available in the screenshots folder.
- Complete ChatGPT conversation exports cannot be fabricated by this workspace. Add original, unedited exports for every assessment session to `prompts/` before submission.
- The repository contains multiple commits. However, the available commit history does not by itself demonstrate a complete test-first Red-Green-Refactor sequence. Do not claim historical TDD evidence that cannot be supported by the actual commits and tests. Any further development should use genuine incremental commits, with the assessment-required AI co-author trailer on AI-assisted commits. Do not backdate or rewrite history.

## Submission checklist

- [ ] Install and verify PostgreSQL driver and PostgreSQL integration.
- [ ] Install frontend dependencies; run frontend tests and production build.
- [ ] Run end-to-end booking/cancellation tests against PostgreSQL, including concurrent requests.
- [ ] Review all code and ensure the developer can explain it.
- [ ] Capture actual application screenshots in `screenshots/`.
- [ ] Add complete original AI conversation exports to `prompts/`.
- [ ] Review the existing Git history and add genuine incremental commits for any further work; do not present later commits as proof of historical TDD.
- [ ] Reconcile every item in `docs/requirement-traceability.md` with actual evidence.
- [ ] Verify public repository link or Git bundle before submission.
