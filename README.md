# Gather — Event Ticket Booking System

A full-stack event discovery and ticket-booking application built for the Incubyte TDD assessment. The assessment requirements are mapped in [`docs/requirement-traceability.md`](docs/requirement-traceability.md); the system design is in [`docs/architecture.md`](docs/architecture.md).

> **Verification snapshot (13 Dec 2026):** GitHub Actions is green for 33 backend tests, 2 PostgreSQL integration tests (simultaneous last-seat booking and cancellation rollback), 9 frontend tests (including customer and admin route-level journeys), and the frontend production build. The workflow also applies the Alembic migration to PostgreSQL 16. This verifies automated checks, not a complete real-browser end-to-end journey or production deployment. See [the successful CI run](https://github.com/nidhi9755/Assessment-/actions/runs/49111893331) and [`reports/test-report.md`](reports/test-report.md).

## Features

- Email/password registration and login with Argon2 password hashing and expiring JWT access tokens.
- Regular-user and administrator authorization; public registration always creates a regular user.
- Admin event creation, full event-detail editing, deletion, and seat additions.
- Upcoming event listing and search by name, venue, category, date range, and price range.
- Ticket booking with whole-number quantity validation, conditional atomic seat allocation, and purchase-time price snapshots.
- User-specific booking history and cancellation with seat restoration.
- React SPA with authentication, event discovery, filters, booking, booking history, and an admin workspace.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React 18, JavaScript, React Router, HTML5, CSS3, Tailwind CSS, Vite |
| Backend | Python, FastAPI, Pydantic |
| Persistence | SQLAlchemy 2, Alembic, PostgreSQL (CI/integration), SQLite (isolated backend tests) |
| Authentication | Argon2 password hashing, PyJWT |
| Backend tests | Pytest, FastAPI TestClient, HTTPX |
| Frontend tests | Vitest, React Testing Library |
| CI | GitHub Actions |

## Repository layout

```text
.github/workflows/ci.yml
backend/
  app/
    api/                 # Auth, events, bookings endpoints
    core/                # JWT, password hashing, auth dependencies
    db/                  # SQLAlchemy engine, sessions, UTC datetime type
    services/            # Authentication and booking workflows
    models.py            # User, Event, Booking models
    schemas.py           # Pydantic request/response schemas
    scripts_create_admin.py
  alembic/               # Database migration environment and versions
  tests/                 # SQLite-backed backend tests and PostgreSQL integration tests
  requirements.txt
frontend/
  src/
    api/                 # Centralized API client and tests
    auth/                # Authentication state
    components/          # Shared UI and route protection
    pages/               # Login, registration, events, bookings, admin
  package.json
  package-lock.json
docs/
  architecture.md
  requirement-traceability.md
  submission-evidence-register.md
  submission-readiness-review.md
  tdd-evidence.md
prompts/
  README.md
  *.pdf                 # Supporting documents; not original conversation exports
reports/
  test-report.md
  final_gap_analysis.md
  security-review.md
screenshots/
  gather_verification_screenshots.pdf
test-report-backend.xml
test-report-frontend.xml
```

## Prerequisites

- Python 3.12+ (CI uses Python 3.12).
- Node.js 22+ and npm.
- PostgreSQL 16+ for PostgreSQL migration and integration checks.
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

Create `backend/.env` from `.env.example`, or export the variables in your shell. Use a real PostgreSQL database and a long random JWT secret; never commit the real `.env` file.

Example (macOS/Linux):

```bash
export DATABASE_URL='postgresql+psycopg://event_user:YOUR_PASSWORD@localhost:5432/event_tickets'
export JWT_SECRET='REPLACE_WITH_A_LONG_RANDOM_SECRET'
export APP_ENV=development
export CORS_ORIGINS='http://localhost:5173'
```

Create the database and database user, then apply migrations from the `backend/` directory:

```bash
alembic upgrade head
```

Provision an administrator securely. The script reads credentials from environment variables and there is no public admin-registration endpoint:

```bash
export ADMIN_EMAIL='admin@example.com'
export ADMIN_PASSWORD='A_LONG_UNIQUE_PASSWORD'
python -m app.scripts_create_admin
```

Start the API:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

OpenAPI documentation is available at `http://127.0.0.1:8000/docs`; the health check is `http://127.0.0.1:8000/health`.

For isolated backend tests, the test fixture uses an in-memory SQLite database. The application default outside tests is a file-backed SQLite database unless `DATABASE_URL` is configured. PostgreSQL migration and integration checks run separately in CI; SQLite results are not presented as PostgreSQL results.

## Frontend setup

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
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

## Tests and CI

Run backend tests:

```bash
cd backend
PYTHONPATH=. python -m pytest -q
```

Run PostgreSQL migration and integration checks after setting `DATABASE_URL` and `TEST_POSTGRES_URL` to a test PostgreSQL database:

```bash
cd backend
alembic upgrade head
PYTHONPATH=. python -m pytest -q tests/test_postgres_integration.py
```

Run frontend tests and build:

```bash
cd frontend
npm test
npm run build
```

The [GitHub Actions workflow](.github/workflows/ci.yml) runs all three verification jobs: backend tests, PostgreSQL migration/concurrency/rollback tests, and frontend tests/build. The latest successful run is [CI #49109575843](https://github.com/nidhi9755/Assessment-/actions/runs/49109575843).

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

Search parameters: `name`, `venue`, `category`, `start_date`, `end_date`, `min_price`, and `max_price`. Date/time filters must include an ISO-8601 timezone offset.

## Booking correctness

Booking uses one conditional SQL `UPDATE` that checks the event is in the future and that enough seats remain. The booking row is created in the same transaction. Cancellation conditionally transitions a confirmed booking and restores seats in the same transaction. The PostgreSQL integration tests verify simultaneous attempts for the last seat and verify that a simulated seat-restoration failure rolls back both the booking status and seat count.

## Screenshots

The repository includes [`screenshots/gather_verification_screenshots.pdf`](screenshots/gather_verification_screenshots.pdf). The developer reports having manually checked this PDF. The screenshot file is not a substitute for a live browser end-to-end test.

## My AI Usage

ChatGPT was used as an AI development assistant for assessment analysis, architecture and implementation planning, test design, code drafts, frontend scaffolding, debugging, and documentation. The submitting developer reviewed the generated suggestions, made project decisions, and is responsible for understanding and validating the submitted code. Automated verification is recorded in GitHub Actions; manual screenshots/workflows are separately identified in the documentation. The project should not be represented as wholly independently authored.

The assessment's original AI conversation-export requirement is **not included in this repository at the user's direction for this submission**. The supporting PDFs in `prompts/` are not original conversation exports and are not presented as such.

## Known limitations and submission notes

- Automated tests and the frontend build pass in CI, but a full browser-driven customer/admin end-to-end journey and responsive-device matrix have not been independently run in this review.
- The frontend suite includes customer registration → event discovery → booking → cancellation and admin event creation → full-detail editing journeys at the React route/component integration level, with API responses mocked. These are not real-browser tests against a running backend.
- Test coverage percentage has not been measured. The production-only npm audit is clean (0 advisories). The full development dependency tree still reports 6 advisories (3 moderate, 1 high, 2 critical); these require separate triage before production-grade developer-tooling assurance.
- Security review is static/source-based; no external penetration test or production deployment audit has been performed. See [`reports/security-review.md`](reports/security-review.md).
- Historical Red-stage terminal outputs for signup and initial database connectivity were not retained. The repository contains a retrospective TDD record and a new, genuine Red-Green cycle for full admin event editing; it does not reconstruct every historical feature cycle. See [`docs/tdd-evidence.md`](docs/tdd-evidence.md).
- Some earlier AI-assisted documentation commits do not contain the assessment-required AI co-author trailer. New AI-assisted commits in the current completion work include the trailer; existing history has not been rewritten.
- The original AI conversation export is intentionally omitted at the user's direction, although it is an assessment deliverable.
- The exact assessment-receipt timestamp was not available during this review, so the first-commit-after-receipt condition has not been independently reconciled.

## Submission links

- Public repository: https://github.com/nidhi9755/Assessment-
- Latest successful CI: https://github.com/nidhi9755/Assessment-/actions/runs/49109575843
- Final gap analysis: [`reports/final_gap_analysis.md`](reports/final_gap_analysis.md)
- Security review: [`reports/security-review.md`](reports/security-review.md)
- Requirement traceability: [`docs/requirement-traceability.md`](docs/requirement-traceability.md)
