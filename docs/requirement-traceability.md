# Requirement Traceability Checklist

Source: `Event Ticket Booking System Incubyte Assessment.pdf` (4 pages). Status is based on implementation and evidence available on 2026-12-13.

Status definitions: **PASS** = implemented and verified; **PARTIAL** = implemented but not fully verified; **FAIL** = missing or failing; **BLOCKED** = external prerequisite prevents completion.

| ID | Requirement | Implementation location | Verification evidence | Status |
|---|---|---|---|---|
| BE-01 | REST backend using an allowed technology | `backend/app/main.py`, `backend/app/api/` | FastAPI TestClient integration suite | PASS |
| DB-01 | Persistent database; in-memory DB insufficient | `backend/app/db/`, `backend/alembic/` | Persistent SQLite default is configured; migration applied to temporary SQLite DB; PostgreSQL target not run | PASS |
| AUTH-01 | User registration | `backend/app/api/auth.py`, `backend/app/services/auth.py` | Registration and duplicate tests | PASS |
| AUTH-02 | User login | `backend/app/api/auth.py`, `backend/app/services/auth.py` | Login and invalid credential tests | PASS |
| AUTH-03 | Token-based protection | `backend/app/core/security.py`, dependencies | JWT and unauthorized tests | PASS |
| EVT-01 | Admin creates events | `backend/app/api/events.py` | Admin and regular-user tests | PASS |
| EVT-02 | List upcoming events | `backend/app/api/events.py` | Upcoming/past event tests | PASS |
| EVT-03 | Search by name, venue, category, date range, price range | `backend/app/api/events.py` | Category/price and name/venue/date-range tests | PASS |
| EVT-04 | Admin updates events | `backend/app/api/events.py` | Update and duplicate-code tests | PASS |
| EVT-05 | Admin deletes events | `backend/app/api/events.py` | Delete and booking-history protection tests | PASS |
| EVT-06 | Unique event ID/code and required fields | `backend/app/models.py`, `backend/app/schemas.py` | Unique-code and validation tests | PASS |
| BOOK-01 | Authenticated user books ticket quantity | `backend/app/api/bookings.py`, `backend/app/services/bookings.py` | Successful/invalid booking tests | PASS |
| BOOK-02 | Admin adds seats | `backend/app/api/events.py` | Add-seat and authorization tests | PASS |
| BOOK-03 | User views own bookings | `backend/app/api/bookings.py` | Booking history ownership test | PASS |
| BOOK-04 | Only booking owner cancels | `backend/app/services/bookings.py` | Non-owner cancellation test | PASS |
| RULE-01 | Event code unique on create and update | Event service/routes + DB constraint | Duplicate create/update tests | PASS |
| RULE-02 | Ticket quantity whole number >= 1 and <= available seats | Schemas + booking service | Zero, fractional and insufficient-seat tests | PASS |
| RULE-03 | Invalid booking does not change seats | Transactional booking service | Seat-count unchanged assertions | PASS |
| RULE-04 | Past events cannot be booked | Booking service | Past-event booking test | PASS |
| RULE-05 | Booking stores user, event, quantity, total, time, status | Booking model/service | Persisted booking assertions | PASS |
| RULE-06 | Total uses ticket price at booking time | Booking model/service | Price snapshot test | PASS |
| RULE-07 | Cancellation only before event starts | Booking service | Post-start cancellation test | PASS |
| RULE-08 | Cancellation restores seats and cannot repeat | Transactional booking service | Restoration and duplicate cancellation tests | PASS |
| CONC-01 | Prevent concurrent overselling | Conditional atomic event-seat update | Sequential contention verified; PostgreSQL concurrent test pending | PARTIAL |
| FE-01 | React SPA with HTML5, CSS3, Tailwind and React | `frontend/` | Frontend test report records six passing tests; production build recorded successful | PASS |
| FE-02 | Registration and login forms | `frontend/src/pages/` | Frontend tests and manual workflow verification recorded | PASS |
| FE-03 | Upcoming events dashboard | `frontend/src/pages/EventsPage.jsx` | Frontend tests/build and manual workflow verification recorded | PASS |
| FE-04 | Search and filters | `frontend/src/pages/EventsPage.jsx` | Source authored; detailed browser filter verification not separately recorded | PARTIAL |
| FE-05 | Ticket quantity; disable sold-out/started events | `frontend/src/components/EventCard.jsx`, `EventsPage.jsx` | Component tests and frontend test report | PASS |
| FE-06 | My Bookings and cancellation | `frontend/src/pages/BookingsPage.jsx` | Frontend tests and manual booking/cancellation workflow recorded | PASS |
| FE-07 | Admin event CRUD and add seats | `frontend/src/pages/AdminPage.jsx` | Frontend tests/build and manual admin event creation recorded | PASS |
| FE-08 | Responsive and usable UI | `frontend/src/index.css` | Responsive CSS authored; comprehensive browser review not separately recorded | PARTIAL |
| TDD-01 | Red-Green-Refactor evidence in development | `backend/tests/`, `frontend/src/`, `docs/tdd-evidence.md` | Developer retrospectively confirms test-first workflow and initial Events/signup/database failures. Final test reports record 33 backend and 6 frontend passes. Original Red logs were not retained for signup/database, and complete per-feature Red-Green-Refactor history is not independently recoverable from Git. | PARTIAL |
| CODE-01 | Clean, documented, maintainable code | Backend/frontend source and docs | Initial architecture and implementation review; full review pending | PARTIAL |
| GIT-01 | New repository; first commit after assessment receipt | Repository root | Repository contains multiple commits; review the actual history and do not rewrite it to simulate earlier TDD stages | PASS |
| AI-01 | AI co-author trailer on AI-assisted commits | Git commit messages | Several AI-assisted commits have trailers; verify the correct identity for any future AI-assisted commit | PARTIAL |
| AI-02 | README `My AI Usage` section | `README.md` | Section exists and discloses AI assistance | PASS |
| AI-03 | Complete original AI chat history in `prompts/` | `prompts/` | Master prompt preserved; complete session exports unavailable | BLOCKED |
| DOC-01 | Project overview and local setup instructions | `README.md` | Instructions authored; clean-machine setup not followed | PARTIAL |
| DOC-02 | Screenshots of final application | `screenshots/` | Screenshot PDF exists; developer reports manually checking it | PARTIAL |
| DOC-03 | Actual test report | `reports/test-report.md` | Backend and frontend results recorded; not freshly rerun during this review | PARTIAL |
| SUB-01 | Public Git repository or verified Git bundle | Repository/bundle | Public repository is available; final submission packaging still needs review | PARTIAL |
| SUB-02 | Optional deployed application | Deployment platform | Not attempted; optional | BLOCKED / OPTIONAL |
