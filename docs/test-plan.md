# ShopGame – Test Plan

Based on the ISTQB Foundation Level (CTFL v4.0) test planning structure.

| | |
|---|---|
| **Project** | ShopGame – MERN game store (React, Express, MongoDB, Docker) |
| **Author** | Dhouha |
| **Version** | 1.0 |
| **Status** | Active |

## 1. Objectives

- Show that the public site and the admin panel work as specified.
- Find defects early (on every push) instead of in production.
- Protect admin features and customer data against common web attacks.

## 2. Scope

**In scope**

| Area | Features |
|---|---|
| Public site | Game catalog, platform filter, reviews, contact form |
| Admin panel | Login/logout, games, categories, platforms, reviews, contacts |
| API | All `/api/*` routes, authentication (JWT), validation, security headers, CORS, rate limit |
| Infrastructure | Docker images build and start; CI pipeline |

**Out of scope (for now)**

- Load/performance testing.
- Cross-browser testing (only Chromium is used in E2E).
- Mobile layout testing.
- The third-party email service (EmailJS): it is replaced by a stub in tests.

## 3. Test levels and tools

| Level | What | Tool | Where it runs |
|---|---|---|---|
| Component / API (integration) | Routes + models + database | Jest + Supertest, separate `shopgame_test` database | Local (`npm test` in `backend/`) and CI on every push |
| System / End-to-end | Real browser on the running app | Playwright (`e2e/`) | Local against the Docker stack |
| Static | Build, dependency audit, secret scan | npm, gitleaks | CI |

Test pyramid: many API tests (58), few E2E tests (10) for the most important journeys only.

## 4. Test techniques (ISTQB black-box)

| Technique | Where it is used |
|---|---|
| Equivalence partitioning | Review rating, game platform (enum), contact fields |
| Boundary value analysis | Rating 0/1/5/6, price -0.01/0/0.01, rate limit 3rd/4th request |
| Decision table | Login (username × password), protected routes (token present × valid) |
| State transition | Login → session → logout |
| Experience-based / negative testing | NoSQL injection, oversized body, unknown CORS origin, mass assignment |

## 5. Risk-based priorities

| Risk | Likelihood | Impact | Priority | Mitigation (tests) |
|---|---|---|---|---|
| Unauthorized access to admin features | Medium | High | **High** | Auth decision tables, protected-route E2E |
| Injection / invalid data stored | Medium | High | **High** | Validation + injection tests |
| Broken purchase/catalog display | Medium | Medium | Medium | Catalog and filter E2E |
| Contact form failure | Low | Medium | Medium | Contact E2E + API tests |
| Cosmetic issues | Medium | Low | Low | Manual only |

## 6. Test environment

- **API tests:** Docker MongoDB, database `shopgame_test` (the helper refuses any database whose name does not end in `_test`). In CI: a MongoDB service container.
- **E2E tests:** the running Docker stack (frontend `http://localhost:3001`, API `http://localhost:5000`). Tests create data with unique names (`E2E ...`) and delete it afterwards.
- **Test data:** created through the API in the test itself; no shared fixtures.

## 7. Entry and exit criteria

**Entry (testing can start)**
- The code builds and the stack starts (`docker-compose up`).
- The admin account is seeded.

**Exit (a change may be merged to `main`)**
- All CI jobs are green: backend tests, frontend build, Docker build.
- No test is skipped without a written reason.
- No open defect with severity *Critical* or *High*.

## 8. Defect management

Severity: **Critical** (data loss, security hole), **High** (feature broken), **Medium** (workaround exists), **Low** (cosmetic).
Report each defect with: title, steps to reproduce, expected result, actual result, severity, environment.
A fixed defect gets a regression test first (example: the login NoSQL injection found by the test suite).

## 9. Traceability (requirement → tests)

| ID | Requirement | Test(s) |
|---|---|---|
| R1 | Visitors can browse games | `public.spec.js` catalog tests; `games.test.js` |
| R2 | Visitors can filter by platform | `public.spec.js` filter test |
| R3 | Visitors can leave a review with rating 1–5 | `reviews.test.js` (EP/BVA) |
| R4 | Visitors can contact the store with a valid email | `contact.test.js`; `public.spec.js` contact tests |
| R5 | Only the admin can create/edit/delete content | `games.test.js` authorization; `admin.spec.js` |
| R6 | Admin login is protected against guessing and injection | `auth.test.js`; `security.test.js` rate limiter |
| R7 | Invalid data is rejected | `games.test.js`, `contact.test.js`, `security.test.js` validation |
| R8 | API sends security headers and restricts CORS | `security.test.js` |

## 10. Known limitations and open items

- Logout does not invalidate the JWT (it stays valid until it expires).
- `mongodb` driver advisory needs a Mongoose major upgrade (breaking change).
- Several frontend lint warnings (unused variables) are not yet fixed.
- E2E tests are not yet part of the CI pipeline.
