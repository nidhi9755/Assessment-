# Requirement Traceability Checklist

Source: original four-page Incubyte Event Ticket Booking System assessment PDF. Status is based on code, test source and CI evidence available on 2026-12-13.

Status definitions: **PASS** = implemented and verified; **PARTIAL** = implemented but not fully verified; **FAIL** = missing or failing; **BLOCKED / EXCLUDED** = not completed or intentionally omitted.

| ID | Requirement | Implementation | Verification evidence | Status |
|---|---|---|---|---|
| BE-01 | REST backend using an allowed technology | FastAPI routers and Pydantic schemas | 33 backend tests pass in CI | PASS |
| DB-01 | Persistent database; in-memory DB insufficient | File-backed SQLite default; PostgreSQL configured by DATABASE_URL | PostgreSQL 16 Alembic migration in CI | PASS |
| AUTH-01 | User registration | `auth.py`, auth service | Registration and duplicate-email tests | PASS |
| AUTH-02 | User login | `auth.py`, auth service | Valid and invalid credential tests | PASS |
| AUTH-03 | Token-based protection | JWT security and user dependency | Token/current-user/unauthorized tests | PASS |
| AUTH-04 | Password hash not exposed | User response schema | Registration test checks password/hash absent | PASS |
| AUTH-05 | Admin role cannot be self-assigned | Registration service always assigns user role | Privilege-escalation test | PASS |
| EVT-01 | Admin creates events | Events API | Admin and regular-user tests | PASS |
| EVT-02 | List upcoming events | Events API | Upcoming/past event tests | PASS |
| EVT-03 | Search name, venue, category, date, price | Events search endpoint | Category/price and name/venue/date tests | PASS |
| EVT-04 | Admin updates events | Events API and full admin edit form | Duplicate-code API tests; AdminPage edit test | PASS (API/UI implementation); PARTIAL (full browser flow) |
| EVT-05 | Admin deletes events | Events API and admin UI | Delete and booking-history protection tests | PASS (API); PARTIAL (full browser flow) |
| EVT-06 | Unique event code and required fields | Pydantic schemas and DB constraints | Create/update duplicate-code tests | PASS |
| BOOK-01 | Authenticated user books ticket quantity | Booking API/service | Successful and invalid booking tests | PASS |
| BOOK-02 | Admin adds seats | Add-seats API and inline admin control | Add-seat API and authorization tests | PASS (API); PARTIAL (full browser flow) |
| BOOK-03 | User views own bookings | Booking history API/UI | Ownership test and manual workflow recorded | PASS (API); PARTIAL (full browser flow) |
| BOOK-04 | Only booking owner cancels | Cancellation service | Non-owner cancellation test | PASS |
| RULE-01 | Unique event code on create/update | Unique constraint and validation | Duplicate create/update tests | PASS |
| RULE-02 | Whole ticket count >= 1 and <= available seats | Pydantic and booking service | Zero, fractional and insufficient-seat tests | PASS |
| RULE-03 | Invalid booking leaves seats unchanged | Transactional booking service | Seat-count unchanged assertions | PASS |
| RULE-04 | Past events cannot be booked | Booking service | Past-event test | PASS |
| RULE-05 | Booking stores user, event, quantity, total, time, status | Booking model/service | Persisted booking assertions | PASS |
| RULE-06 | Price uses purchase-time ticket price | Booking snapshot fields | Price snapshot test | PASS |
| RULE-07 | Cancellation only before event starts | Cancellation service | Post-start cancellation test | PASS |
| RULE-08 | Cancellation restores seats once | Conditional state transition and transaction | PostgreSQL concurrent-cancellation and rollback tests | PASS |
| CONC-01 | Prevent concurrent overselling | Conditional atomic seat update | PostgreSQL simultaneous last-seat test | PASS (targeted integration) |
| CONC-02 | Prevent double seat restoration on concurrent cancellation | Conditional booking-state transition | PostgreSQL simultaneous-cancellation integration test | PASS (targeted integration) |
| FE-01 | React SPA using HTML5/CSS3/Tailwind/React | React/Vite/Tailwind app | 9 frontend tests (including full route-level customer/admin journeys) and production build pass | PASS (build/test); PARTIAL (E2E) |
| FE-02 | Registration and login forms | Login/Register pages and auth context | Customer route-level integration test covers registration and login with mocked API responses | PASS (route integration); PARTIAL (real-browser/backend E2E) |
| FE-03 | Upcoming events dashboard | Events page and EventCard | Customer route-level integration test verifies event discovery/rendering; EventCard tests | PASS (route/component integration); PARTIAL (real-browser E2E) |
| FE-04 | Search/filter events | Events page filters | Source implementation; full browser filter journey not automated | PARTIAL |
| FE-05 | Booking button, quantity, disable sold-out/started | EventCard and booking modal | Customer route-level integration test covers quantity selection and booking request; EventCard and backend tests | PASS (route/component integration); PARTIAL (real-browser E2E) |
| FE-06 | My Bookings and cancellation | Bookings page and API | Customer route-level integration test covers booking history and cancellation with mocked API; backend ownership/cancellation tests | PASS (route integration/API); PARTIAL (real-browser E2E) |
| FE-07 | Admin create/update/delete/add seats | Admin page and Events API | Admin route-level integration test covers event creation and full-detail editing; backend tests cover API mutations | PASS (create/edit route integration and API); PARTIAL (delete/add-seat real-browser journey) |
| FE-08 | Visually appealing responsive design | Responsive CSS and screenshots PDF | Developer reports manually checking screenshot PDF; no viewport matrix | PARTIAL |
| TDD-01 | Red-Green-Refactor pattern in commit history | Test sources and TDD evidence record | Original workflow is developer-reported; one new admin-edit Red-Green cycle is linked to actual CI runs | PARTIAL |
| CODE-01 | Clean, readable, maintainable code | Backend/frontend source and docs | Source review and CI; full independent code-quality audit not run | PARTIAL |
| GIT-01 | Fresh repo and first commit after assessment received | Public Git repository | Multiple commits exist; exact receipt timestamp not available for independent comparison | PARTIAL |
| GIT-02 | Frequent descriptive commits | Git history | Multiple descriptive commits; initial app was committed as a large batch | PARTIAL |
| AI-01 | AI co-author trailer on every AI-assisted commit | Commit messages | Some earlier AI-assisted docs commits lack trailers; current final-review commits include them | PARTIAL |
| AI-02 | README My AI Usage section | README | AI tools/tasks disclosed | PASS |
| AI-03 | Original AI conversation exports in prompts | `prompts/` | Intentionally excluded at user's direction; support PDFs are not original exports | BLOCKED / EXCLUDED |
| DOC-01 | Project overview and local setup | README | Setup instructions present; clean-machine manual setup not performed | PARTIAL |
| DOC-02 | Final application screenshots | `screenshots/gather_verification_screenshots.pdf` | File present; developer reports manually checked | PASS (developer-reported) |
| DOC-03 | Actual test report | `reports/test-report.md` and CI | Latest run links to actual green CI jobs | PASS |
| SUB-01 | Public Git repository link or Git bundle | Public GitHub repository | Public repo is accessible | PASS |
| SUB-02 | Optional deployed application | Deployment platform | Not deployed | OPTIONAL |

## Latest CI evidence

https://github.com/nidhi9755/Assessment-/actions/runs/49112465701

- 33 backend tests passed.
- PostgreSQL migration and all 3 integration tests passed (last-seat booking, simultaneous cancellation, and rollback).
- 9 frontend tests passed, including customer and admin route-level integration journeys (API mocked).
- Frontend production build passed.
- Production-only dependency audit reported 0 advisories.

See `docs/tdd-evidence.md`, `reports/security-review.md` and `reports/final_gap_analysis.md` for detailed qualifications.
