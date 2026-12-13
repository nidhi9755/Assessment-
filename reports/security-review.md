# Security Review

Review date: 2026-12-13  
Scope: Static review of the committed backend/frontend source, configuration examples, migrations and automated security-related tests. This is not a penetration test or production security certification.

## Findings

| Area | Observed implementation | Assessment |
|---|---|---|
| Password storage | Passwords are hashed with Argon2; the user response schema does not expose the hash. | Implemented; registration test asserts password/hash are absent from response. |
| Login errors | Unknown email and incorrect password return the same HTTP 401 message. | Implemented; timing equivalence is not guaranteed because a nonexistent user does not perform a dummy Argon2 verification. |
| JWT | HS256 bearer tokens include issued-at and expiry claims. Protected routes decode the token and load the user from the database. | Implemented; production mode rejects the hard-coded development default. Minimum production secret length/entropy is not programmatically enforced. |
| Role authorization | Public registration always creates a regular user. Admin endpoints use a database-backed role dependency. | Implemented; tests cover public role escalation and regular-user denial for event creation/seat addition. Additional negative tests for every admin route would improve coverage. |
| Booking ownership | Booking history is filtered by authenticated user; cancellation checks owner ID. | Implemented and tested. |
| Input validation | Pydantic validates email, password length, event fields, date-time offsets, ticket quantities, seat additions and monetary ranges. | Implemented for the current API contracts. |
| SQL injection | Queries use SQLAlchemy expressions/ORM parameters. | No unsafe string-built SQL observed in reviewed paths. |
| Database integrity | Unique email/event-code constraints, seat and price checks, booking foreign keys and transactional service logic are present. | Implemented; PostgreSQL CI tests exercise concurrent booking and cancellation rollback. |
| Secret management | `.env` is ignored; committed environment examples contain placeholders. Production mode rejects the default JWT secret. | Good baseline. Keep real credentials out of Git and use a secret manager in deployment. |
| CORS | Origins are read from `CORS_ORIGINS`; credentials are enabled with an explicit origin list. | Configure only trusted production origins. |
| Browser token storage | Access token is stored in localStorage. | Known risk: an XSS vulnerability could expose the token. Consider secure HttpOnly/SameSite cookies and a corresponding CSRF design before production use. |
| Rate limiting | No login/registration rate limiter or account lockout was found. | Not implemented; brute-force/credential-stuffing protection remains a hardening item. |
| Browser security headers | A CSP and comprehensive security-header middleware were not found in the reviewed code. | Not implemented/verified. |
| Dependency vulnerabilities | The production-only audit (`npm audit --omit=dev`) in CI reports 0 advisories. The full development dependency tree reports 6 advisories (3 moderate, 1 high, 2 critical), including Vite/esbuild development-server advisories. Vite was upgraded to 6.4.5 and React Router to 7.18.7; the remaining development-tree advisories still need package-level triage. | Production-only dependency audit: PASS (0 advisories). Development dependency tree: PARTIAL (6 advisories remain). |
| Logging and data exposure | No intentional password/token logging was identified in reviewed request paths. | Static inspection only; runtime logging configuration still needs deployment review. |

## Automated security-related evidence

- Registration returns no password or password hash.
- Public registration cannot self-assign the admin role.
- Invalid credentials are rejected.
- Protected current-user access requires a valid JWT.
- Regular users are rejected from event creation and seat addition.
- Only the booking owner can cancel; another user's booking history is not exposed.
- PostgreSQL integration tests verify atomic seat allocation and cancellation rollback.

Latest CI run: https://github.com/nidhi9755/Assessment-/actions/runs/49111893331

## Recommended hardening before production

1. Replace localStorage bearer-token persistence with a carefully designed secure cookie approach, or document the accepted XSS threat model.
2. Add login/registration rate limiting and a dummy password-hash verification path for unknown users.
3. Enforce a minimum production JWT secret length and entropy.
4. Add CSP and other appropriate security headers.
5. Inspect the detailed npm advisory report, update vulnerable direct/transitive dependencies safely, rerun tests, and repeat the audit; then run a dynamic security test against a deployed test environment.
6. Add negative authorization tests for all admin mutations and cross-user booking access.

## Overall assessment

**Functional security controls are present and tested, but production security is only partially assessed.** No claim of being unhackable or fully penetration-tested is made.
