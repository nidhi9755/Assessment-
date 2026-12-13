# Test and Verification Report

Run date: 2026-12-13 (workspace local date)

## Backend automated tests

Command:

```bash
cd backend
PYTHONPATH=. pytest -q
```

Actual output from the final recorded run:

```text
.................................                                        [100%]
33 passed in 5.33s
```

Breakdown:

| Test file | Passing |
|---|---:|
| `tests/test_auth.py` | 6 |
| `tests/test_events.py` | 15 |
| `tests/test_bookings.py` | 12 |
| **Total** | **33** |

Coverage includes registration, duplicate registration, public-role escalation rejection, JWT login, invalid credentials, protected endpoints, admin event operations, unique event codes, event normalization, event search/listing, timezone/date filters, UTC timestamp normalization, seat addition, successful booking, invalid whole-number quantity, insufficient seats, past-event booking, booking price snapshots, ownership, cancellation, seat restoration, duplicate cancellation, post-start cancellation, and last-seat oversell prevention in sequential competing requests.

## Additional executed checks

- `python -m compileall -q app tests` — completed successfully.
- `PYTHONPATH=. alembic upgrade head --sql` — generated offline SQL successfully.
- `alembic upgrade head` against a temporary SQLite database — completed; verified `users`, `events`, `bookings`, and `alembic_version` tables exist.

## Frontend command attempts

- `npm test` — blocked: `sh: 1: vitest: not found` (frontend dependencies are not installed).
- `npm run build` — blocked: `sh: 1: vite: not found` (frontend dependencies are not installed).

## Not yet executed / blocked

- PostgreSQL runtime migration and integration tests: PostgreSQL server and psycopg driver are unavailable; outbound package downloads failed.
- True concurrent booking test against PostgreSQL: pending.
- Frontend Vitest suite and Vite production build: React/Vite packages are not installed and npm package cache is empty; network access is unavailable.
- Browser end-to-end tests and screenshots: pending frontend installation/build.
- Test coverage percentage: not reported; coverage command has not been executed.
- Deployment: not attempted.

No test counts, coverage percentages, screenshots, commits, or deployment outcomes are fabricated in this report.
