# Code0 Development Log

## Overview (Two Honest Phases)

This log documents my real usage of the **Frigga Code0** VS Code extension on **CloudDeck (Mini Cloud Console)**:

- **Phase A (Post-Build Review):** The initial CloudDeck backend and frontend were built earlier with Antigravity. Afterwards, I used Code0 in VS Code to review existing modules for security gaps, edge cases, and code quality.
- **Phase B (Feature Development):** After completing the initial build and reviews, I used Code0 to build new features and improvements.

Code0 was **not** used to build the original project, and no entries are backdated.

---

## Table of Contents

### Phase A — Post-Build Reviews
- [Entry 1: Auth & JWT Security Review](#entry-1)
- [Entry 2: TO BE FILLED FROM MY ANSWERS](#entry-2)
- [Entry 3: TO BE FILLED FROM MY ANSWERS](#entry-3)

### Phase B — Feature Development
- [Entry 4: TO BE FILLED FROM MY ANSWERS](#entry-4)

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
  - [`docs/screenshots/code0 task 1a.png`](docs/screenshots/code0%20task%201a.png)
  - [`docs/screenshots/code0 task 1b.png`](docs/screenshots/code0%20task%201b.png)
  - [`docs/screenshots/code0 task 1c.png`](docs/screenshots/code0%20task%201c.png)
  - [`docs/screenshots/code0 task 1d.png`](docs/screenshots/code0%20task%201d.png)
  - [`docs/screenshots/codeo task 1e.png`](docs/screenshots/codeo%20task%201e.png)

---

## Entry 2

### Task
TO BE FILLED FROM MY ANSWERS

### Phase
TO BE FILLED FROM MY ANSWERS

### Date
TO BE FILLED FROM MY ANSWERS

### What I asked Code0
TO BE FILLED FROM MY ANSWERS

### What Code0 produced
TO BE FILLED FROM MY ANSWERS

### What I accepted or rejected and why
TO BE FILLED FROM MY ANSWERS

### What I verified myself
TO BE FILLED FROM MY ANSWERS

### Outcome
TO BE FILLED FROM MY ANSWERS

### Evidence
TO BE FILLED FROM MY ANSWERS

---

## Entry 3

### Task
TO BE FILLED FROM MY ANSWERS

### Phase
TO BE FILLED FROM MY ANSWERS

### Date
TO BE FILLED FROM MY ANSWERS

### What I asked Code0
TO BE FILLED FROM MY ANSWERS

### What Code0 produced
TO BE FILLED FROM MY ANSWERS

### What I accepted or rejected and why
TO BE FILLED FROM MY ANSWERS

### What I verified myself
TO BE FILLED FROM MY ANSWERS

### Outcome
TO BE FILLED FROM MY ANSWERS

### Evidence
TO BE FILLED FROM MY ANSWERS

---

## Entry 4

### Task
TO BE FILLED FROM MY ANSWERS

### Phase
TO BE FILLED FROM MY ANSWERS

### Date
TO BE FILLED FROM MY ANSWERS

### What I asked Code0
TO BE FILLED FROM MY ANSWERS

### What Code0 produced
TO BE FILLED FROM MY ANSWERS

### What I accepted or rejected and why
TO BE FILLED FROM MY ANSWERS

### What I verified myself
TO BE FILLED FROM MY ANSWERS

### Outcome
TO BE FILLED FROM MY ANSWERS

### Evidence
TO BE FILLED FROM MY ANSWERS

---

## Reflection

### What I learned
TO BE FILLED FROM MY ANSWERS

### Where Code0's suggestions were weak or wrong
TO BE FILLED FROM MY ANSWERS
