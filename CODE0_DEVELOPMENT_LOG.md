# Code0 Development Log

## Overview (Two Honest Phases)

This log documents my real usage of the **Frigga Code0** VS Code extension on **CloudDeck (Mini Cloud Console)**:

- **Phase A (Post-Build Review):** The initial CloudDeck backend and frontend were built earlier with Antigravity. Afterwards, I used Code0 in VS Code to review existing modules for security gaps, edge cases, and code quality. In Phase A, Code0 wrote the review and Antigravity applied the changes.
- **Phase B (Feature Development):** After completing the initial build and reviews, I used Code0 to build new features and improvements.

Code0 was **not** used to build the original project, and no entries are backdated.

---

## Table of Contents

### Phase A — Post-Build Reviews
- [Entry 1: Auth & JWT Security Review](#entry-1)
- [Entry 2: State Machine & Start/Stop/Terminate Edge-Case Review](#entry-2)

### Phase B — Feature Development
- [Entry 3: Budget Guard (Initial Endpoints via Code0, Enforcement & UI Completed via Antigravity)](#entry-3)
- [Entry 4: Budget Guard — Enforce on Start Only & Update Postman Tests](#entry-4)

---

## Entry 1

### Task
Auth & JWT Security Review

### Phase
Phase A (Post-build review)

### Date
2026-12-24

### What I asked Code0
"Review this JWT auth middleware and login/register code for security gaps. List each issue, explain why it matters, and suggest a minimal fix. Don't rewrite the whole file." (with `server/src/middleware/auth.js`, `server/src/controllers/authController.js`, and `server/src/routes/authRoutes.js` open).

### What Code0 produced
Code0 flagged 5 items:
1. JWT stored in `localStorage` (XSS risk) — suggested switching to `httpOnly` cookies in `authRoutes.js`.
2. No rate limiting on auth endpoints — suggested adding `express-rate-limit` on `/api/auth` in `server/src/app.js`.
3. `JWT_SECRET` not validated at startup — suggested throwing an error in `server/src/app.js` if missing.
4. Missing email verification and password reset flow.
5. No account lockout after failed login attempts.

### What I accepted or rejected and why
- **Accepted #2 (Auth rate limiting):** Installed `express-rate-limit` (using the named `{ rateLimit }` export to avoid deprecation warnings), configured `100` requests per 15 minutes per IP with JSON `{ success: false, message }` responses, and mounted it on `/api/auth` in `server/src/app.js`.
- **Accepted #3 (`JWT_SECRET` startup validation) with correction:** Placed the check inside `startServer()` in `server/src/server.js` (after `dotenv.config()` runs) rather than in `app.js`, so importing `app.js` doesn't crash before `.env` loads.
- **Deferred #1 (`httpOnly` cookies):** Already documented as a known limitation in `README.md`; switching now would require `cookie-parser`, `withCredentials`, rewriting `protect` middleware, and updating all Postman Bearer tests.
- **Rejected #4 (Email verification / password reset):** Out of assessment scope and requires an external SMTP/email service.
- **Deferred #5 (Account lockout):** IP-level rate limiting (#2) already mitigates brute force without adding `User` schema complexity.

### Who made the change
Code0 reviewed; Antigravity applied the change.

### What I verified myself
- Ran `JWT_SECRET="" node src/server.js` → exited immediately with code `1` (`Fatal: JWT_SECRET environment variable is required.`).
- Sent `POST /api/auth/login` and checked response headers → confirmed `RateLimit-Limit: 100`, `RateLimit-Remaining: 99`, `RateLimit-Reset: 900`.
- Ran the full Postman/Newman collection (`npx newman run postman/Mini_Cloud_Console.postman_collection.json`) → `18/18` requests and `35/35` assertions passed (0 failed).

### Outcome
Added fail-fast `JWT_SECRET` validation and `/api/auth` rate limiting in commit `e916979` (`server/package.json`, `server/package-lock.json`, `server/src/app.js`, `server/src/server.js`).

Code0 identified the issue. I applied the fix using Antigravity and verified it by running `JWT_SECRET="" node src/server.js` (confirming fail-fast exit code 1), checking `RateLimit-*` headers on `POST /api/auth/login`, and running the full 18-request Newman/Postman suite (`18/18` requests, `35/35` assertions passed).

### Evidence
- Commit `e916979` on `main`
- Screenshots:
  - [`docs/screenshots/code0-task-1a.png`](docs/screenshots/code0-task-1a.png)
  - [`docs/screenshots/code0-task-1b.png`](docs/screenshots/code0-task-1b.png)
  - [`docs/screenshots/code0-task-1c.png`](docs/screenshots/code0-task-1c.png)
  - [`docs/screenshots/code0 -task-1d.png`](docs/screenshots/code0%20-task-1d.png)
  - [`docs/screenshots/codeo-task-1e.png`](docs/screenshots/codeo-task-1e.png)

---

## Entry 2

### Task
State Machine & Start/Stop/Terminate Edge-Case Review

### Phase
Phase A (Post-build review)

### Date
2026-12-25

### What I asked Code0
"Review this state machine and the start/stop/terminate logic for edge cases: double clicks, invalid transitions, two open usage records. Explain each in simple words and suggest small fixes." (Code0 inspected `server/src/utils/stateMachine.js` and `server/src/controllers/instanceController.js`).

### What Code0 produced
Code0 flagged 3 items:
1. Double-click race condition on `start` — suggested checking `if (instance.status !== 'pending') return 409`.
2. Invalid transitions gap — suggested re-checking `if (instance.status !== nextStatus) throw ...` right before `instance.save()`.
3. Two open `UsageRecord`s under concurrent requests — suggested replacing `findOne` + `create` with `UsageRecord.findOneAndUpdate({ instance, stoppedAt: null }, { $set: ... }, { new: true, upsert: false })` and returning `409` if `!usageRecord`.

### What I accepted or rejected and why
- **Accepted #1 (Double-click race condition) with a corrected fix:** Code0's `instance.status !== 'pending'` check would have broken restarting `stopped` servers (`stopped -> start`). Instead, replaced read-then-save in `createTransitionHandler` with an atomic `Instance.findOneAndUpdate({ _id, owner, status: previousStatus }, { $set: { status: nextStatus } }, { new: true })`, returning `409` if a concurrent request already changed the state.
- **Rejected #2 (`instance.status !== nextStatus` before `save()`):** Dead code—a local JS property cannot change one line after assignment in single-threaded Node.
- **Accepted #3 (Database guarantee against two open `UsageRecord`s) with a corrected fix:** Code0's `upsert: false` snippet returns `null` when no open record exists, which would block every valid `start`. Instead, added a MongoDB partial unique index on `UsageRecord` (`{ instance: 1 }`, `{ unique: true, partialFilterExpression: { stoppedAt: null } }`).

### Who made the change
Code0 reviewed; Antigravity applied the change.

### What I verified myself
- Fired two concurrent `POST /api/instances/:id/start` requests via `Promise.all` → returned `[ 200, 409 ]` and created only `1` open `UsageRecord`.
- Verified `stopped -> start` restart still works (`200 running`), proving restarts were not broken.
- Ran the full 18-request Newman/Postman suite (`npx newman run postman/Mini_Cloud_Console.postman_collection.json`) → `18/18` requests and `35/35` assertions passed (0 failed).

### Outcome
Made state transitions atomic and added a MongoDB partial unique index for open `UsageRecord`s in commit `a1cba1a` (`server/src/controllers/instanceController.js`, `server/src/models/UsageRecord.js`).

Code0 identified the concurrency risk. I applied the corrected fixes using Antigravity and verified them with a concurrent double-start test (`[ 200, 409 ]`, `1` open record), a `stopped -> start` restart check (`200 running`), and the 18-request Newman/Postman suite (`18/18` requests, `35/35` assertions passed).

### Evidence
- Commit `a1cba1a` on `main`
- Screenshots (from original Code0 chat):
  - [`docs/screenshots/code0-task-2a.png`](docs/screenshots/code0-task-2a.png)
  - [`docs/screenshots/code0-task-2b.png`](docs/screenshots/code0-task-2b.png)
  - [`docs/screenshots/code0-task-2c.png`](docs/screenshots/code0-task-2c.png)
  - [`docs/screenshots/code0-task-2d.png`](docs/screenshots/code0-task-2d.png)
  - [`docs/screenshots/code0-task-2e.png`](docs/screenshots/code0-task-2e.png)

---

## Entry 3

### Task
Budget Guard (`User.budget`, `GET/PUT /api/budget`, Launch/Start blocking, and 80% warning UI)

### Phase
Phase B (Feature development)

### Date
2026-12-25

### What I asked Code0
"This is a Node/Express/Mongoose project. Add a budget feature to the User model: a 'budget' field (Number, min 0, default null meaning no budget). Add two authenticated routes: GET /api/budget (returns the user's budget) and PUT /api/budget (sets it). Validate that the budget is a number >= 0 or null, and reject strings and objects (NoSQL injection safety). Follow the existing structure for routes, controllers and error handling. Keep it small, show me which files you change, and explain each change in simple words."

### What Code0 produced
Code0 added `budget` (`Number`, `min: 0`, `default: null`) to `server/src/models/User.js`, added `validateBudget` in `server/src/middleware/validate.js` (changing `module.exports` to `{ validateRequest, validateBudget }`), created `server/src/controllers/budgetController.js` and `server/src/routes/budgetRoutes.js`, and mounted `/api/budget` in `server/src/app.js`. After the server failed with `exit 1` due to `validate.js` changing from a default export to an object, Code0 updated `authRoutes.js` and `instanceRoutes.js` to destructure `{ validateRequest, validateBudget }`. Later, on a follow-up prompt, Code0 created a plan note in `.code0/tasks/` and hit its daily OpenRouter usage limit before implementing the remaining enforcement/UI.

### What I accepted or rejected and why
- **Accepted Code0's `/api/budget` implementation** (`62339ff`) after verifying all 8 route tests (`200`, `400`, `401`) and regression checks.
- **Fixed risks noticed during inspection:** Guarded `req.body` in `validateBudget` and `budgetController.setBudget` against empty request bodies, removed unused `validateBudget` imports from `authRoutes.js` and `instanceRoutes.js`, and added `.code0/` to `.gitignore`.
- **Completed remaining Budget Guard via Antigravity:** Added `getBudgetStatus` (80% warning) and `wouldExceedBudget` (24h projection) in `billing.js`, enforced `409` blocking in `launchInstance` & `startInstance`, added the Budget Guard UI in `DashboardPage.jsx` & `BillingPage.jsx`, and added 5 Postman tests.

### Who made the change
Code0 built `User.budget`, `validateBudget`, and `GET/PUT /api/budget` (`62339ff`). Antigravity fixed edge-case guards and completed Launch/Start enforcement, React UI, and Postman tests after Code0 hit its daily limit.

### What I verified myself
- Tested all 8 `GET/PUT /api/budget` cases (`200`, `400` on `"abc"`, `{"$gt": 0}`, `-5`, and `401` with no token) — all passed.
- Verified `Start` blocked over budget (`409 Budget exceeded: projected 24h cost (₹48) exceeds your ₹10 budget`), empty-body `PUT /api/budget` (`200`), `vite build` (`597ms`), and the full 23-request Newman/Postman suite (`23/23` requests, `45/45` assertions passed).

### Outcome
Budget Guard is live across backend, frontend, and Postman tests, and merged from `budget-guard` into `main`.

### Evidence
- Commit `62339ff` on `budget-guard` + merge into `main` (`65db2f1`)
- Screenshots (from original Code0 chat):
  - [`docs/screenshots/code0-task-3a.png`](docs/screenshots/code0-task-3a.png)
  - [`docs/screenshots/code0-task-3b.png`](docs/screenshots/code0-task-3b.png)

---

## Entry 4

### Task
Budget Guard — Enforce on Start Only & Update Postman Tests

### Phase
Phase B (Feature development)

### Date
2026-12-26

### What I asked Code0
"Update Budget Guard so it only blocks starting an instance, not launching one (since a `pending` server costs ₹0 until it starts). Specifically: 1. In `server/src/controllers/instanceController.js`, remove `checkBudgetLimit` from `launchInstance`, while keeping it in `startInstance`. 2. In `client/src/pages/BillingPage.jsx`, update the Budget Guard description text from `blocks Launch/Start` to `blocks Start`. 3. In `postman/Mini_Cloud_Console.postman_collection.json`, change `Negative - Budget Exceeded on Launch (409)` so it launches a server (`201`) and then tests that `POST /api/instances/{{budgetTestInstanceId}}/start` returns `409` with `'Budget exceeded'`. Keep all other code unchanged and explain each change in simple words."

### What Code0 produced
Code0 removed `checkBudgetLimit` from `launchInstance` in `server/src/controllers/instanceController.js` (keeping it in `startInstance`), updated the Budget Guard description in `client/src/pages/BillingPage.jsx`, and split the Postman test into `Negative - Budget Exceeded - Launch (201)` (saving `{{budgetTestInstanceId}}`) and `Negative - Budget Exceeded on Start (409)`.

### What I accepted or rejected and why
Accepted all three changes as-is after inspecting `git diff`—blocking `Start` rather than `Launch` matches real cloud billing because `pending` instances cost ₹0 until started.

### Who made the change
Code0 made the code and Postman changes (`c057f37`).

### What I verified myself
- Ran `cd /Users/yasaswine/Downloads/CloudDeck && npx newman run postman/Mini_Cloud_Console.postman_collection.json` myself in the VS Code terminal → `24/24` requests and `47/47` assertions passed (`0` failed), confirming `Launch` returned `201` and `Start` returned `409 Budget exceeded`.
- Antigravity verified `cd client && npm run build` (`✓ built in 622ms`).

### Outcome
Budget Guard now allows launching `pending` instances (`201`) and blocks `Start` (`409`) when a 24h projection exceeds the user's budget (`c057f37`).

### Evidence
- Commit `c057f37` on `main`
- Screenshots (from original Code0 chat):
  - [`docs/screenshots/code0-task-4a.png`](docs/screenshots/code0-task-4a.png)
  - [`docs/screenshots/code0-task-4b.png`](docs/screenshots/code0-task-4b.png)
  - [`docs/screenshots/code0-task-4c.png`](docs/screenshots/code0-task-4c.png)
  - [`docs/screenshots/code0-task-4d.png`](docs/screenshots/code0-task-4d.png)

---

## Reflection

### What I learned
- Pure utility functions (`stateMachine.js`, `billing.js`) and database-level constraints (MongoDB partial unique indexes and atomic `findOneAndUpdate`) make business rules much safer and easier to test than controller-only checks.
- Always test AI-generated code against real edge cases (empty request bodies, concurrent clicks, restarts) instead of assuming it works.

### Where Code0's suggestions were weak or wrong
- In Task 1, Code0 suggested placing `JWT_SECRET` validation in `app.js` (before `dotenv.config()` runs in `server.js`) and suggested switching to `httpOnly` cookies without accounting for `protect` middleware, Axios, or Postman tests.
- In Task 2, Code0's three code snippets had real bugs: `status !== 'pending'` would have broken restarting `stopped` servers, `status !== nextStatus` was dead code, and `findOneAndUpdate(..., { upsert: false })` would have blocked every valid `start`.
- In Task 3, Code0 changed `validate.js` from a default export to a named export, left unused imports in `authRoutes.js` / `instanceRoutes.js`, and didn't guard `req.body` against empty payloads.
