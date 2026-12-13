# Test and Verification Report

Report date: 2026-12-13  
Repository: `nidhi9755/Assessment-`  
Latest successful workflow: [GitHub Actions run #49111893331](https://github.com/nidhi9755/Assessment-/actions/runs/49109575843)

## Latest CI verification

| Area | Actual check | Result |
|---|---|---|
| Backend | `python -m pytest -q` on Python 3.12 | 33 passed |
| PostgreSQL migration | `alembic upgrade head` against PostgreSQL 16 service | Passed |
| PostgreSQL integration | `pytest -q tests/test_postgres_integration.py` | 2 passed |
| Frontend | `npm ci`, then `npm test` on Node 22 | 9 passed (4 test files) |
| Frontend production build | `npm run build` | Passed |

The PostgreSQL integration tests verify simultaneous requests for the last available seat and transaction rollback when seat restoration fails during cancellation. The latest workflow is [CI run #49111893331](https://github.com/nidhi9755/Assessment-/actions/runs/49111893331); it verifies the current frontend dependency lock and CI configuration.

## Historical local test reports

- `test-report-backend.xml` at repository root records 33 backend tests with no failures.
- `test-report-frontend.xml` at repository root is an earlier report recording 6 frontend tests. The latest frontend suite contains 7 passing tests; the CI run above is the current evidence for that count.
- Earlier local report recorded one Starlette deprecation warning. CI jobs completed successfully.

## PostgreSQL and database

- CI starts a PostgreSQL 16 service and applies the Alembic migration to a fresh test database.
- The PostgreSQL integration suite verifies last-seat contention and cancellation rollback.
- Isolated backend API tests use an in-memory SQLite fixture. These results are not represented as PostgreSQL results.
- The application's default database URL is a file-backed SQLite database unless `DATABASE_URL` is configured.

## Manual and browser verification

- The developer previously recorded manual registration, login, admin event creation, booking, booking history, cancellation and seat restoration workflows.
- `screenshots/gather_verification_screenshots.pdf` is present; the developer reports manually checking the PDF.
- New route-level integration tests exercise customer registration → discovery → booking → cancellation and administrator sign-in → event creation → full-detail editing. These use mocked API responses in jsdom; they are not real-browser tests against a running backend. A full browser-driven E2E journey, responsive-device matrix and clean-machine manual setup were not run.

## Coverage and security testing

- Test coverage percentage has not been measured.
- The source-based security review is in `reports/security-review.md`.
- The production-only audit (`npm audit --omit=dev`) reports 0 advisories. The complete development dependency tree still reports 6 advisories (3 moderate, 1 high, 2 critical); these are not included in the production-only audit and remain a developer-tooling hardening item. Dynamic application security testing and penetration testing have not been performed.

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
- Historical XML reports: `test-report-backend.xml`, `test-report-frontend.xml`
- Latest CI: https://github.com/nidhi9755/Assessment-/actions/runs/49109575843
