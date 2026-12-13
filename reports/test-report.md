# Test and Verification Report

Run date: 2026-12-13

## Backend automated tests

- Backend test suite: 33 passed, 1 warning.
- JUnit report: `test-report-backend.xml`.
- Coverage includes authentication, registration, authorization, event management, booking, cancellation, seat restoration, ownership checks, validation, and sequential last-seat contention.
- Warning: one Starlette deprecation warning.

## Frontend automated tests

- Frontend test suite: 6 passed.
- JUnit report: `test-report-frontend.xml`.
- Test execution completed successfully.

## Frontend production build

- `npm.cmd run build` completed successfully.

## PostgreSQL verification

- PostgreSQL 17 connectivity verified.
- Initial Alembic migration applied successfully.
- Expected tables verified: `alembic_version`, `users`, `bookings`, and `events`.

## Manual workflow verification

The following workflows were exercised:

- User registration and login.
- Admin creation and event creation.
- User event booking.
- Booking history.
- Booking cancellation.
- Seat restoration after cancellation.

## Screenshots and evidence

- Verification screenshot document: `screenshots/gather_verification_screenshots.pdf`.

## Remaining limitations

- True concurrent booking integration test against PostgreSQL remains outstanding.
- Automated browser end-to-end testing has not been confirmed.
- Test coverage percentage has not been measured.
- Deployment verification has not been reported.

## Evidence files

- `test-report-backend.xml`
- `test-report-frontend.xml`
- `screenshots/gather_verification_screenshots.pdf`

All results above reflect executed checks. Outstanding tests are explicitly identified rather than represented as completed.
