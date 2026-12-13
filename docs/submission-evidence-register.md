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
| Application screenshots | `screenshots/gather_verification_screenshots.pdf` exists in the repository. | File present; contents not inspected in this review | Open the PDF and confirm each image is a genuine capture of the final running application, with key user/admin workflows represented. |
| Complete original AI chat history | `prompts/README.md` explicitly says the included support PDFs are not original ChatGPT exports and identifies the testing-planning conversation as reconstructed. | Missing / incomplete | Export the actual assessment-related conversations in their original format. Do not present reconstructed summaries as original exports. If recovery is impossible, disclose the limitation. |
| Git TDD development history | Git history contains multiple commits, but the visible commit messages do not by themselves establish a test-first Red-Green-Refactor sequence. | Needs evidence | Do not backdate or fabricate stages. If original test-first evidence exists, link the actual commits/tests; otherwise state that historical TDD evidence is incomplete. |
| AI co-author trailers | Several existing commits include an AI co-author trailer. | Present on some commits | Preserve valid trailers on AI-assisted commits as required by the assessment. A trailer is attribution, not proof of TDD or proof that every commit was AI-assisted. |

## Important documentation inconsistency

The current `README.md` submission checklist still says that Git is initialized but there are no commits yet. That statement is stale: the reviewed `main` history contains multiple commits, including the latest documentation review commit. Update this README statement only after checking the complete history and the assessment's exact Git/TDD requirement.

The README also contains a few setup examples with obvious placeholder values. They are examples, not working credentials. Never replace them with real passwords, tokens, or secrets in a public repository.

## Safe next steps

1. Inspect the screenshot PDF locally and record which final application workflows it actually proves.
2. Re-run backend tests, frontend tests, frontend production build, and PostgreSQL migration checks; update the test report only with fresh observed results.
3. Add a true concurrent PostgreSQL booking integration test and preserve its real output.
4. Recover and add authentic AI conversation exports, or disclose that they cannot be recovered.
5. Reconcile the stale Git-history statement in the README and any other conflicting verification claims.
6. Keep the TDD claim limited to what the actual commit/test history proves.

## Change boundary

This file is newly added documentation. No existing application source, tests, reports, README, prompt files, screenshots, or historical commits were modified to create it.
