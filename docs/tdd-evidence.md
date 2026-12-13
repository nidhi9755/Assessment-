# TDD Evidence and Development Record

Record date: 2026-12-13  
Repository: `nidhi9755/Assessment-`  
Purpose: Record the developer's retrospective description of the original workflow and the genuine, newly captured Red-Green evidence in CI. This document does not recreate missing historical terminal output.

## 1. Evidence categories

1. **Repository artifacts:** current test source, test reports, workflow runs and Git commits.
2. **Developer recollection:** the developer confirmed that tests were written and run before implementation, then rerun after implementation. The developer specifically recalled an initial Events failure and initial signup/database-connectivity failures.
3. **Missing historical artifacts:** original terminal output for signup and database connectivity, and individual Red-stage logs/commits for every original feature, were not retained.

A test file proves that a test exists. A passing report proves the recorded final result. Neither alone proves an earlier failing execution.

## 2. Developer-reported original TDD workflow

The developer stated that tests were done first. The developer recalled:
- **Events:** a failure/error occurred when event tests were run before the implementation was completed.
- **Signup:** an initial failure occurred, but its terminal output was not saved.
- **Database connectivity:** an initial connection failure occurred, but its terminal output was not saved.
- **Other development work:** the developer described using the test-first sequence; the repository does not contain separate original Red outputs for every such feature.

This is a retrospective developer statement, not contemporaneous terminal evidence.

## 3. Existing test sources

| Area | Test source | Behaviors represented |
|---|---|---|
| Authentication | `backend/tests/test_auth.py` | Registration, duplicate email, login, invalid password, JWT-protected current-user endpoint, public admin-role escalation rejection |
| Events | `backend/tests/test_events.py` | Admin creation, authorization, unique codes, upcoming list, search, seat addition, update/delete, timestamp normalization and validation |
| Bookings | `backend/tests/test_bookings.py` | Booking, quantity validation, insufficient seats, past-event rejection, price snapshot, ownership, cancellation, seat restoration, sequential last-seat contention |
| PostgreSQL integration | `backend/tests/test_postgres_integration.py` | Simultaneous last-seat booking and cancellation transaction rollback |
| Frontend | `frontend/src/api/client.test.js`, `frontend/src/components/EventCard.test.jsx`, `frontend/src/pages/AdminPage.test.jsx`, `frontend/src/App.integration.test.jsx` | API client behavior, event card booking availability, full admin event-detail editing request, customer registration/discovery/booking/cancellation journey, and admin sign-in/event creation/editing journey. App integration tests run in jsdom with mocked API responses; they are not real-browser/backend E2E tests |

## 4. New, directly verifiable Red-Green cycle: full admin event editing

This is a genuine cycle performed during the final review. It is evidence for this admin-edit behavior only; it is not presented as proof of every historical feature cycle.

| Stage | Evidence |
|---|---|
| Red — test first | Commit `182dc77` added `frontend/src/pages/AdminPage.test.jsx` before the implementation change. CI run [49109203214](https://github.com/nidhi9755/Assessment-/actions/runs/49109203214) failed in the frontend test step while the backend job passed. |
| Green — implementation | Commit `c89770b` added a complete edit form for event code, name, venue, category, date/time and ticket price, plus an inline seat-add control. |
| Green — rerun | CI run [49109352425](https://github.com/nidhi9755/Assessment-/actions/runs/49109352425) passed backend tests, all 7 frontend tests and the production build. |
| Regression/integration follow-up | CI run [49109575843](https://github.com/nidhi9755/Assessment-/actions/runs/49109575843) passed backend, frontend, PostgreSQL migration, concurrency and cancellation rollback jobs. |

The failed Red run is preserved as a GitHub Actions run, but its full console log is not copied into this repository. The test source, commit sequence and run status are independently inspectable.

## 5. Latest automated Green evidence

Latest successful CI run: [49109575843](https://github.com/nidhi9755/Assessment-/actions/runs/49109575843)

- Backend SQLite/API suite: 33 tests passed.
- PostgreSQL integration: 2 tests passed.
- Frontend: 7 tests passed.
- Frontend production build: passed.
- PostgreSQL 16 Alembic migration: passed.

The historical XML files at repository root are not both the latest count: `test-report-backend.xml` records 33 backend tests; `test-report-frontend.xml` is an earlier six-test report. The latest seven-test result is recorded by the CI run.

## 6. Red-Green-Refactor limitation

The newly added admin-edit behavior has a captured test-first Red run followed by implementation and passing regression run. A separate Refactor commit/log for that exact cycle was not created. The original application features do not have a complete per-feature sequence of retained Red output, Green output and refactor commits. Therefore, do not claim that the full historical Red-Green-Refactor sequence is independently reconstructable from Git.

## 7. What must not be done

- Do not invent or recreate terminal output and label it as original historical evidence.
- Do not backdate commits or rewrite history to simulate old TDD stages.
- Do not claim the current passing test report proves an earlier failure.
- Do not treat the new admin-edit Red-Green cycle as proof for every original feature.
- Capture real failing and passing output for any further TDD work when it occurs.

## 8. Suggested assessment wording

> I followed a test-first workflow during development: I wrote tests before implementing the corresponding behavior, ran them, implemented the functionality and reran the tests. I remember initial failures while working on Events, signup and database connectivity, but I did not retain the original terminal output for every feature. During final review, I also added a new test-first cycle for complete administrator event editing: the test was committed first and failed in CI, the form was implemented in the next commit, and the same CI suite then passed. The current repository contains the test source and successful backend, PostgreSQL and frontend CI results. I am disclosing that the complete historical Red-Green-Refactor sequence for all original features cannot be reconstructed from the saved artifacts.

---
This record was prepared from repository artifacts, GitHub Actions runs and the developer's retrospective statements. It is not an original transcript.
