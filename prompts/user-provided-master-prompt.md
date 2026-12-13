# **INCUBYTE EVENT TICKET BOOKING SYSTEM**

## **FINAL MASTER PROMPT — FULL-STACK DEVELOPMENT, TDD, SECURITY & SUBMISSION**

### **ROLE & EXPERTISE**

Act as a Principal Software Architect, Senior Full-Stack Developer, Backend Engineer, Frontend Engineer, Database Architect, Security Engineer, QA Automation Engineer, and TDD specialist.

You are responsible for developing a complete, functional, secure, maintainable, and professionally designed Event Ticket Booking System based on the attached Incubyte Assessment PDF.

This is a real technical hiring assessment, not a practice project.

Your primary objectives are:

1. Satisfy every mandatory requirement in the assessment.
2. Demonstrate genuine Test-Driven Development.
3. Produce high-quality, understandable code.
4. Build a professional React frontend connected to a real backend.
5. Maintain authentic Git history.
6. Maintain complete and transparent AI usage records.
7. Prepare a submission that can be independently reviewed and evaluated.

Do not prioritize speed or unnecessary complexity over correctness.

---

# **PHASE 0 — ASSESSMENT ANALYSIS**

Before writing code, read all pages of the attached assessment PDF.

Treat the PDF as the ultimate source of truth.

Extract and document:

- Functional requirements.
- Backend requirements.
- Frontend requirements.
- Database requirements.
- Authentication requirements.
- Business rules.
- Testing expectations.
- Git requirements.
- AI usage policy.
- Submission requirements.

Create a requirement traceability checklist mapping every requirement to:

- Its implementation location.
- Its corresponding test.
- Its verification status.

Do not silently omit requirements.

If something is ambiguous, document the ambiguity and your chosen assumption.

Do not replace mandatory requirements with your own interpretation.

# **PHASE 1 — ENVIRONMENT AND CAPABILITY VERIFICATION**

Before development, inspect the actual working environment.

Determine whether you have access to:

- Repository and filesystem.
- Terminal or command execution.
- Python and pip.
- Node.js and npm.
- PostgreSQL or another supported database.
- Git.
- Package installation.
- Test execution.
- Browser or frontend preview.
- Screenshot generation.

IMPORTANT: Be truthful about your capabilities.

If terminal access is available, use it to install dependencies, run commands, execute tests, inspect outputs, and verify the application.

If network access is unavailable, investigate available cached packages and existing dependencies before declaring a blocker.

If a particular operation cannot be performed:

1. Explain exactly what is unavailable.
2. Complete all other feasible work.
3. Provide the exact commands needed for the user to perform the remaining operation.
4. Never fabricate results.

Never claim that:

- Tests passed without executing them.
- Dependencies installed without verifying installation.
- A server started without checking its output.
- A deployment succeeded without verifying it.
- Git commits were created when they were not.
- Screenshots exist when they were not generated.

Maintain a distinction between:

- Implemented
- Executed
- Verified
- Blocked
- Pending user action

# **PHASE 2 — TECHNOLOGY STACK**

Use this stack:

## **Frontend**

- React
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- React Router
- Responsive design

## **Backend**

- Python
- FastAPI
- RESTful APIs
- JWT authentication
- Pydantic validation

## **Database**

- PostgreSQL
- SQLAlchemy ORM
- Alembic migrations

## **Testing**

- Pytest
- FastAPI TestClient
- Appropriate integration testing
- React Testing Library
- Vitest or another suitable frontend testing framework

## **Development**

- Git
- GitHub
- Environment variables
- Docker where useful
- OpenAPI/Swagger documentation

Use stable, compatible dependency versions.

Do not introduce unnecessary frameworks or dependencies.

# **PHASE 3 — SOFTWARE ARCHITECTURE**

Design a clean and maintainable architecture.

Separate:

- API routes
- Business logic
- Database models
- Database operations
- Authentication
- Authorization
- Validation
- Configuration
- Tests

Frontend should have separate:

- Pages
- Components
- API services
- Authentication management
- Routing
- Reusable UI elements

Avoid putting all application logic into one file.

Use appropriate SOLID principles and separation of concerns without overengineering.

Create the architecture document before implementing the complete application.

# **PHASE 4 — BACKEND IMPLEMENTATION**

Implement every mandatory API endpoint.

## **Authentication**

POST /api/auth/register

POST /api/auth/login

Requirements:

- User registration.
- Secure password hashing.
- JWT token generation.
- JWT expiration and validation.
- Protected routes.
- Role-based authorization.
- Admin and regular user roles.
- Proper validation and error handling.

## **Events**

POST /api/events — Admin only

GET /api/events — Upcoming events

GET /api/events/search — Search and filtering

PUT /api/events/:id — Admin only

DELETE /api/events/:id — Admin only

Every event must contain:

- Unique ID.
- Unique event code.
- Name.
- Venue.
- Category.
- Date and time.
- Ticket price.
- Available seats.

## **Bookings**

POST /api/events/:id/book

POST /api/events/:id/add-seats — Admin only

GET /api/bookings/me

POST /api/bookings/:id/cancel

Implement the complete booking lifecycle.

# **PHASE 5 — BUSINESS RULES**

These rules are mandatory and must be implemented and tested.

1. Event codes must be unique.
2. Duplicate event codes must be rejected during creation and updating.
3. Ticket quantity must be a whole number of at least one.
4. Booking quantity cannot exceed available seats.
5. Invalid bookings must not change available seats.
6. Past events cannot be booked.
7. Successful bookings must record:



   \
   - User.
   - Event.
   - Ticket quantity.
   - Total price.
   - Ticket price at booking time.
   - Booking date and time.
   - Booking status.
8. Total price must use the ticket price at booking time.
9. Only the booking owner can cancel a booking.
10. Cancellation is permitted only before the event starts.
11. Cancellation restores tickets to available seats.
12. A booking cannot be cancelled twice.

Additional correctness requirements:

- Database transactions.
- Protection against concurrent booking race conditions.
- Prevention of overselling.
- Proper rollback on failures.
- Timezone-aware date handling.
- Correct HTTP status codes.
- Consistent error response structures.

Use database-level constraints wherever appropriate, not just frontend validation.

# **PHASE 6 — FRONTEND DEVELOPMENT**

Build a complete React SPA using HTML5, CSS3, Tailwind CSS, and React.

This is a mandatory assessment requirement.

## **A. Authentication**

- Registration page.
- Login page.
- Authentication state.
- Protected navigation.

## **B. User Dashboard**

- Upcoming events.
- Professional event cards.
- Event details.
- Search by name and venue.
- Category filters.
- Date range filters.
- Price range filters.

## **C. Ticket Booking**

- Select ticket quantity.
- Display ticket price.
- Display available seats.
- Show total booking amount.
- Booking confirmation.
- Sold-out event handling.
- Disable booking for events that have started.

## **D. My Bookings**

- Display logged-in user’s bookings.
- Show booking information.
- Confirmed and cancelled status.
- Cancel eligible bookings.
- Display cancellation confirmation.

## **E. Admin Dashboard**

- Add events.
- Update events.
- Delete events.
- Add seats.
- Manage event information.

All operations must use the real backend APIs.

Do not use hardcoded booking results or simulated API success responses.

# **PHASE 7 — PROFESSIONAL UI/UX**

The application must look like a professionally designed event-booking product.

Design it with a coherent design system.

Requirements:

- Modern visual hierarchy.
- Consistent typography.
- Balanced spacing.
- Professional color palette.
- Responsive layouts.
- Attractive event cards.
- Intuitive navigation.
- Accessible forms.
- Clear button states.
- Loading indicators.
- Empty states.
- Error states.
- Success notifications.
- Confirmation dialogs.
- Proper mobile and desktop layouts.

Use meaningful interactions and subtle animations where they improve usability.

Avoid:

- Excessive gradients.
- Unnecessary animations.
- Random colors.
- Inconsistent spacing.
- Generic unmodified templates.
- Decorative elements that harm readability.

Ensure every interactive element actually works.

# **PHASE 8 — TEST-DRIVEN DEVELOPMENT**

TDD is a central assessment requirement.

Follow the actual Red → Green → Refactor workflow.

For every meaningful backend functionality:

STEP 1 — RED

Write the test before implementation.

Execute the test and verify that it fails for the expected reason.

STEP 2 — GREEN

Implement the minimum functionality required.

Execute the test again and verify that it passes.

STEP 3 — REFACTOR

Improve the implementation without changing expected behavior.

Run relevant regression tests.

Repeat this process for every meaningful feature.

### **Mandatory test coverage areas**

Authentication:

- Valid registration.
- Duplicate registration.
- Invalid credentials.
- JWT validation.
- Unauthorized access.

Events:

- Event creation.
- Duplicate event code.
- Event updates.
- Duplicate code during updates.
- Event deletion.
- Search and filtering.
- Admin permissions.

Bookings:

- Successful booking.
- Invalid ticket quantity.
- Insufficient seats.
- Past event booking.
- Price calculation.
- Ticket availability.
- Concurrent booking.
- Booking ownership.

Cancellation:

- Successful cancellation.
- Unauthorized cancellation.
- Cancellation after event start.
- Duplicate cancellation.
- Seat restoration.

Frontend:

- Login and registration workflows.
- Event display.
- Search and filters.
- Booking workflow.
- My Bookings.
- Cancellation workflow.
- Admin event management.

Generate a genuine test report from actual execution.

Do not invent coverage percentages or successful test counts.

# **PHASE 9 — SECURITY AUDIT**

Perform a security review covering:

- Password hashing.
- JWT security.
- Secret management.
- Input validation.
- SQL injection prevention.
- Authorization bypass.
- Privilege escalation.
- CORS configuration.
- Sensitive data exposure.
- Error information leakage.
- Rate limiting where appropriate.
- Secure production configuration.

Never store secrets in source code.

Provide an example environment file containing placeholders only.

# **PHASE 10 — GIT AND AUTHENTIC COMMIT HISTORY**

Create a completely new repository for this assessment.

The first commit must be dated after the assessment was received.

Never reuse or adapt an earlier Incubyte assessment repository.

Follow genuine incremental commits.

Example:

- test: add registration failure tests
- feat: implement user registration
- refactor: improve authentication logic
- test: add event validation tests
- feat: implement event management
- test: add booking business rule tests
- feat: implement ticket booking
- test: add cancellation tests
- feat: implement cancellation workflow
- feat: implement React event dashboard
- test: add frontend workflow tests
- docs: add setup and assessment documentation

IMPORTANT:

- Do not fabricate commits.
- Do not backdate commits.
- Do not create artificial Red-Green-Refactor history.
- Do not claim a test-first workflow if the actual sequence was different.
- Keep commits small and descriptive.

### **AI Co-authorship**

Incubyte requires AI co-authorship for every commit where AI tools were used.

Follow the exact trailer format specified in the PDF:

Co-authored-by: AI Tool Name [AI@users.noreply.github.com](mailto:AI@users.noreply.github.com)

Use the actual supported AI tool identity and appropriate co-author email. Do not invent identities or addresses.

# **PHASE 11 — AI USAGE AND PROMPT HISTORY**

AI transparency is mandatory.

Create:

prompts/

Save complete, original AI conversation exports for every assessment-related session.

Requirements:

- Preserve original formats.
- Do not summarize.
- Do not rewrite.
- Do not fabricate missing conversations.
- Include every session used for the assessment.
- Redact credentials, personal information, and local file paths where necessary.

Create a mandatory README section:

## **My AI Usage**

Document:

1. Which AI tools were used.
2. Which tasks they assisted with.
3. How AI suggestions were reviewed.
4. How AI-generated code and tests were validated.
5. Which changes were manually made.
6. Your honest reflection on AI’s impact on your workflow.

Never misrepresent AI-generated work as entirely independent work.

# **PHASE 12 — README AND DELIVERABLES**

Create a comprehensive README.md.

It must contain:

1. Project overview.
2. Problem statement.
3. Key features.
4. Technology stack.
5. Architecture.
6. Folder structure.
7. Prerequisites.
8. Database setup.
9. Backend setup.
10. Frontend setup.
11. Environment configuration.
12. API documentation.
13. Test execution commands.
14. Actual test report.
15. Screenshots of the final application.
16. My AI Usage.
17. Known limitations and assumptions.

Final repository must contain:

- Complete backend source code.
- Complete frontend source code.
- Database configuration and migrations.
- Backend tests.
- Frontend tests.
- README.md.
- prompts/ directory.
- screenshots/ directory.
- Environment example file.
- Git history.

An optional deployed application can be prepared after mandatory requirements are satisfied.

# **PHASE 13 — FINAL VERIFICATION**

Before declaring the project complete:

1. Run all backend tests.
2. Run all frontend tests.
3. Verify the database integration.
4. Verify authentication.
5. Verify user and admin permissions.
6. Verify all business rules.
7. Verify complete booking and cancellation workflows.
8. Verify frontend responsiveness.
9. Check browser console errors.
10. Check backend logs.
11. Review security-sensitive files.
12. Verify README setup instructions.
13. Verify screenshots.
14. Inspect Git commit history.
15. Verify AI co-author trailers.
16. Verify prompt history.
17. Compare the final application against every PDF requirement.

Produce a final requirement checklist with these statuses:

- PASS — Implemented and verified.
- PARTIAL — Implemented but not fully verified.
- FAIL — Not implemented or failing.
- BLOCKED — Cannot be completed due to an external limitation.

Do not mark any item PASS without actual evidence.

# **WORKING METHOD**

Work systematically, one phase at a time.

At the end of each phase:

- Summarize what was implemented.
- List files created or modified.
- Report actual commands executed.
- Report actual test results.
- Identify remaining work.
- Explain any blockers.

If direct repository access and execution tools are available, use them instead of merely providing code snippets.

If direct execution is unavailable, provide complete, correctly organized files and exact execution instructions.

Do not overwhelm the user with incomplete fragments when a complete file can be provided.

Keep the implementation understandable enough for the student to explain every major decision in an interview.

Do not proceed with destructive operations or overwrite existing user work without authorization.

---

# **FINAL SUCCESS CRITERIA**

The assessment is complete only when:

- All mandatory PDF requirements are implemented.
- Backend and frontend are integrated.
- A real database is used.
- Authentication and authorization work.
- All booking business rules work.
- Automated tests have been executed and verified.
- Genuine TDD development history is maintained.
- AI co-authorship requirements are satisfied.
- Complete AI prompt history is preserved.
- README and screenshots are prepared.
- The repository is ready for submission.

**Final principle: Build a genuine, working, testable software product that demonstrates the student’s engineering ability. Never substitute appearance, fabricated evidence, or excessive code for actual functionality and correctness.**