# Submission Evidence Register

Review date: 2026-12-13  
Repository: `nidhi9755/Assessment-`  
Branch reviewed: `main`  
Purpose: A factual index of submission evidence and remaining verification work.

> This register is supplementary. It does not replace the README, test report, assessment requirements, original AI conversation exports, screenshots, or Git history. It does not claim that an unverified item is complete.

## Evidence matrix

| Requirement | Repository evidence observed | Status | Action before submission |
|---|---|---|---|
| Public GitHub repository | Public repository and `main` branch are accessible. | Done | Keep the repository link in the submission. |
| Project explanation | `README.md` describes the application, features, architecture links, and technology stack. | Done | Ensure README statements remain consistent with the evidence below. |
| Backend/frontend setup | Backend and frontend setup instructions and test commands are in `README.md`. | Present | Perform a clean setup once and note any environment-specific steps. |
| My AI Usage disclosure | `README.md` has a `My AI Usage` section describing assistance and verification. | Present | Keep disclosure accurate and aligned with authentic conversation exports. |
| Automated test report | `reports/test-report.md`, `test-report-backend.xml`, and `test-report-frontend.xml` are present. The Markdown report records 33 backend tests and 6 frontend tests passing. | Recorded; not independently rerun in this review | Re-run both suites from documented commands before final submission and retain fresh output. |
| PostgreSQL verification | `reports/test-report.md` records PostgreSQL 17 connectivity, initial Alembic migration, and expected tables. | Recorded | Re-run against the intended PostgreSQL environment; keep the concurrent-booking integration test marked outstanding until it passes. |
| Application screenshots | `screenshots/gather_verification_screenshots.pdf` exists. The developer reports having manually checked the PDF. | File present; developer-reviewed | Ensure the PDF is included in the final submission and represents the final running application. |
| Complete original AI chat history | `prompts/README.md` explicitly says the included support PDFs are not original ChatGPT exports and identifies the testing-planning conversation as reconstructed. | Missing / incomplete | Export the actual assessment-related conversations in their original format. Do not present reconstructed summaries as original exports. If recovery is impossible, disclose the limitation. |
| Git TDD development history | `docs/tdd-evidence.md` records the developer's retrospective confirmation of test-first work, current test files, final passing reports, and missing original Red-stage outputs. Git history does not preserve every Red-Green-Refactor cycle as separate commits/logs. | Developer-reported TDD; historical Red evidence incomplete | Keep the claim transparent. Do not fabricate old logs, backdate commits, or describe the full historical sequence as independently auditable. Capture authentic outputs for any new test-first work. |
| AI co-author trailers | Several existing commits include an AI co-author trailer. | Present on some commits | Preserve valid trailers on AI-assisted commits as required by the assessment. A trailer is attribution, not proof of TDD or proof that every commit was AI-assisted. |

## Notes on evidence quality

- The backend and frontend test files prove that the tests exist; the XML/Markdown reports record final passing results.
- The developer confirmed that tests were written and run before implementation, and then rerun after implementation. The developer recalls an initial Events test failure and initial signup/database connection failures.
- The original terminal output for signup and database connection failures was not retained. The repository does not contain a complete set of original Red-stage logs or intermediate commits for each feature.
- See `docs/tdd-evidence.md` for the detailed evidence classification and suggested assessment wording.

## Safe next steps

1. Re-run backend tests, frontend tests, frontend production build, and PostgreSQL migration checks; update the test report only with fresh observed results.
2. Add and run a true concurrent PostgreSQL booking integration test and preserve its real output.
3. Recover and add authentic AI conversation exports, or disclose that they cannot be recovered.
4. Keep the README, architecture, requirement traceability, and test report consistent with actual verification.
5. Capture real Red and Green terminal output for any further TDD work at the time it is performed; do not recreate historical output.

## Change boundary

This register is supplementary documentation. The TDD evidence record was added as a separate file. No application source, test implementation, test reports, original prompts, screenshots, or historical commits were altered to manufacture TDD evidence.
