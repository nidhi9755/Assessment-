# Submission Evidence Register

Review date: 2026-12-13  
Repository: `nidhi9755/Assessment-`  
Branch: `main`  
Purpose: Index the available assessment evidence and clearly identify exceptions.

## Evidence matrix

| Requirement | Evidence | Status | Notes |
|---|---|---|---|
| Public GitHub repository | Public repository and main branch | Done | https://github.com/nidhi9755/Assessment- |
| Project explanation | README, architecture and traceability docs | Present | Updated during final review |
| Backend tests | GitHub Actions backend job | Passed | 33 tests |
| PostgreSQL migration | GitHub Actions PostgreSQL job | Passed | PostgreSQL 16, Alembic upgrade from fresh service DB |
| PostgreSQL concurrency | `backend/tests/test_postgres_integration.py` | Passed | Simultaneous last-seat booking and simultaneous cancellation; cancellation restores seats only once |
| Cancellation rollback | PostgreSQL failure-injection test | Passed | Confirms status and seat count roll back together |
| Frontend tests/build | GitHub Actions frontend job | Passed | 9 tests and production build; includes customer and admin route-level journeys with mocked API; production-only dependency audit clean |
| Admin event editing | `AdminPage.jsx` and `AdminPage.test.jsx` | Passed | Full event fields; test-first Red-Green cycle linked in TDD evidence |
| Screenshots | `screenshots/gather_verification_screenshots.pdf` | Present; developer-reported checked | The assistant did not independently inspect each PDF page |
| TDD history | `docs/tdd-evidence.md` | Partial | Retrospective original workflow statement plus one new verifiable Red-Green cycle; original logs missing for signup/database and full historical cycles |
| AI co-author trailers | Existing Git commit messages | Partial | Some earlier AI-assisted docs commits lack trailers; current final-review commits include them; history not rewritten |
| My AI Usage | README section | Present | ChatGPT assistance disclosed |
| Original AI conversation exports | `prompts/README.md` | Excluded at user's direction | This is a known unmet assessment deliverable; support PDFs are not original exports |
| Security review | `reports/security-review.md` | Completed (static review) | Dynamic testing, dependency audit and penetration testing not performed |
| Final gap analysis | `reports/final_gap_analysis.md` | Completed | Lists remaining limitations |
| Public submission link | Public GitHub repo | Done | No Git bundle required for the public-repository option |
| Optional deployment | None | Optional | Not required |

## Latest successful verification

[GitHub Actions run #49112465701](https://github.com/nidhi9755/Assessment-/actions/runs/49112465701)

- Backend: 33 passed.
- PostgreSQL integration: 3 passed.
- Frontend: 9 passed, including customer registration/discovery/booking/cancellation and admin create/edit route-level journeys (API mocked).
- Frontend build: passed.
- Production dependency audit: 0 advisories.
- Full development dependency tree: 6 advisories remain (3 moderate, 1 high, 2 critical).
- PostgreSQL Alembic migration: passed.

## Important distinctions

- Current test source and successful reports establish final passing behavior; they do not retroactively create original Red logs.
- The admin-edit test was committed before its implementation and produced a real failed CI run, followed by a passing CI run after implementation. Additional full-app route-level customer/admin journey tests pass; they mock API responses and are not real-browser/backend E2E tests.
- Screenshot PDF presence and the developer's manual review are recorded separately from the assistant's own inspection.
- Original AI exports are intentionally omitted per user instruction, not silently treated as completed.
- The existing commit history has not been rewritten to add missing trailers or simulate historical TDD.

## Final status

The core application and automated CI checks are passing. Full assessment compliance is not claimed because original AI exports were excluded, complete historical TDD evidence is unavailable, and some earlier AI-assisted documentation commits lack co-author trailers. See `reports/final_gap_analysis.md`.
