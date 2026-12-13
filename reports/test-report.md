# Test and Verification Report

Report date: 2026-12-13  
Repository: `nidhi9755/Assessment-`  
Latest successful workflow: [GitHub Actions run #49112465701](https://github.com/nidhi9755/Assessment-/actions/runs/49112465701)

## Latest CI verification

| Area | Actual check | Result |
|---|---|---|
| Backend | `python -m pytest -q` on Python 3.12 | 33 passed |
| PostgreSQL migration | `alembic upgrade head` against PostgreSQL 16 service | Passed |
| PostgreSQL integration | `pytest -q tests/test_postgres_integration.py` | 3 passed |
| Frontend | `npm ci`, then `npm test` on Node 22 | 9 passed |
| Frontend production build | `npm run build` | Passed |
| Production dependency audit | `npm audit --omit=dev` | 0 advisories |

The PostgreSQL integration suite verifies simultaneous last-seat booking, simultaneous cancellation with exactly one seat restoration, and transaction rollback when seat restoration fails. The complete latest workflow passed: [CI run #49112465701](https://github.com/nidhi9755/Assessment-/actions/runs/49112465701).

## Database and concurrency

- CI starts a PostgreSQL 16 service and applies the Alembic migration to a fresh test database.
- The PostgreSQL suite verifies two simultaneous buyers cannot both book the final seat.
- It also verifies two simultaneous cancellation requests transition one booking only once and restore its seats only once.
- An injected database failure during seat restoration verifies that cancellation status and event seat count roll back together.
- Isolated backend API tests use an in-memory SQLite fixture. These results are not represented as PostgreSQL results.
- The application's default database URL is file-backed SQLite unless `DATABASE_URL` is configured.

## Frontend and manual verification

- 9 Vitest tests pass, including route-level customer registration → event discovery → booking → cancellation and administrator sign-in → event creation → full-detail editing journeys.
- These route-level tests run in jsdom with mocked API responses; they are not real-browser tests against a running backend.
- The developer previously recorded manual registration, login, admin event creation, booking, booking history, cancellation and seat restoration workflows.
- `screenshots/gather_verification_screenshots.pdf` is present; the developer reports manually checking the PDF.
- A full browser-driven E2E journey, responsive-device matrix and clean-machine manual setup were not run.

## Coverage and security testing

- Test coverage percentage has not been measured.
- The production-only audit reports 0 advisories. The complete development dependency tree still reports 6 advisories (3 moderate, 1 high, 2 critical); these remain a developer-tooling hardening item.
- The source-based security review is in `reports/security-review.md`.
- Dynamic application security testing and penetration testing have not been performed.

## TDD evidence

- Original signup and database-connection Red-stage terminal output was not retained.
- The developer's retrospective description and historical evidence limitations are documented in `docs/tdd-evidence.md`.
- A new admin-edit test was committed before its implementation, failed in CI, then passed after implementation. The linked Red and Green runs are recorded in that document.

## Remaining limitations

- Full browser-driven customer/admin end-to-end verification remains outstanding.
- Original AI conversation exports are intentionally omitted at the user's direction; the supporting PDFs in `prompts/` are not represented as original exports.
- Complete historical Red-Green-Refactor evidence for every original feature is not preserved in Git.
- Some earlier AI-assisted documentation commits do not contain the assessment-required AI co-author trailer; history has not been rewritten.

## Evidence locations

- CI workflow: `.github/workflows/ci.yml`
- Backend tests: `backend/tests/`
- PostgreSQL integration tests: `backend/tests/test_postgres_integration.py`
- Frontend tests: `frontend/src/`
- Latest CI: https://github.com/nidhi9755/Assessment-/actions/runs/49112465701
