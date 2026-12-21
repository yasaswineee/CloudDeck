# CloudDeck — Mini Cloud Console

A full-stack MERN simulation of a cloud provider's console (built for the Frigga Cloud Software Developer Intern assessment). Users register, log in, launch pretend server instances, control their lifecycle (`start`, `stop`, `terminate`), and view pay-as-you-go usage billing.

## What Problem It Models
CloudDeck is a **simulation** (no real VMs are provisioned) that models real cloud-console engineering problems:
- **Invalid state transitions:** Preventing illegal actions like stopping an already-stopped or terminated server via a pure server-side state machine.
- **Resource quotas:** Enforcing a hard limit of 5 non-terminated instances per user on the server.
- **Usage-based billing ("taxi meter"):** Opening a `UsageRecord` on `start`, closing it on `stop` (or `terminate` while `running`), and snapshotting `pricePerHour` at start time so future price changes never alter historical bills.

## Features
- **Authentication:** User registration & login with `bcryptjs` password hashing and stateless JWT Bearer tokens.
- **Instances Dashboard:** Summary bar (Active Servers `x/5`, Running Now, Total Cost), color-coded status badges, state-machine-aware action buttons, inline Terminate confirmation, and loading/empty/error states.
- **Launch Server:** Form with name validation and server-side pricing (`small` ₹2/hr, `medium` ₹4/hr, `large` ₹8/hr) with clear `409` quota-exceeded feedback.
- **Billing Summary:** Total cost across all usage so far (including currently running servers metered up to `now`) and a per-instance breakdown table.

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Frontend** | React 18 + Vite | Component UI and fast dev/build tooling |
| **Routing** | `react-router-dom` | Protected routes, public-only routes, and navigation |
| **HTTP Client** | `axios` | Centralized API instance with JWT request & `401` response interceptors |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`) + `lucide-react` | Utility-first responsive styling and SVG icons |
| **Backend** | Node.js + Express | REST API routing, middleware pipeline, and central error handler |
| **Database** | MongoDB Atlas + Mongoose | Document schemas (`User`, `Instance`, `UsageRecord`) with indexes & validation |
| **Auth & Security** | `bcryptjs` + `jsonwebtoken` | Salted password hashing and signed JWT verification |
| **Validation** | `express-validator` | Strict type & format validation (rejects object payloads to block NoSQL injection) |
| **API Testing** | Postman + `newman` | Automated status-code and response-shape assertions |

## Architecture

```mermaid
flowchart LR
  User["Browser (React + Vite :5173)"] -->|"Axios + Bearer JWT"| Express["Express API (:5001)"]
  Express -->|"protect + express-validator"| Controllers["Controllers"]
  Controllers -->|"Pure rules"| Utils["stateMachine.js & billing.js"]
  Controllers -->|"Mongoose ODM"| Atlas[("MongoDB Atlas")]
  Express -->|"Central errorHandler"| User
```

### Request Flow: "Stop" an Instance (`POST /api/instances/:id/stop`)
1. **UI (`InstanceCard` -> `DashboardPage`):** User clicks **Stop**; card buttons disable (`busyMap[id] = 'stop'`).
2. **HTTP (`services/api.js`):** Axios request interceptor attaches `Authorization: Bearer <token>`.
3. **Middleware (`auth.js` -> `instanceRoutes.js`):** `protect` verifies the JWT and attaches `req.user`; `isMongoId()` validates `:id` (`400` if malformed).
4. **Controller (`instanceController.js`):** Queries `Instance.findOne({ _id: id, owner: req.user._id })` (`404` if not found or owned by another user).
5. **State Machine (`utils/stateMachine.js`):** `getNextStatus(instance.status, 'stop')` returns `'stopped'` if `running`, or throws `400` otherwise.
6. **Usage Metering (`UsageRecord`):** Finds the open record (`stoppedAt: null`) and sets `stoppedAt: new Date()`, then saves `instance.status = 'stopped'`.
7. **Response & Re-render:** Returns `200 { success: true, instance }`; `DashboardPage` shows a toast and refreshes `/api/instances` and `/api/billing/summary`.

## Folder Structure

```text
CloudDeck/
├── client/
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/   # InstanceCard, Navbar, ProtectedRoute
│       ├── context/      # AuthContext (session restore + login/register/logout)
│       ├── pages/        # LoginPage, RegisterPage, DashboardPage, LaunchPage, BillingPage
│       └── services/     # api.js (Axios instance + interceptors)
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/       # db.js, pricing.js
│       ├── controllers/  # authController, instanceController, billingController
│       ├── middleware/   # auth.js, validate.js, errorHandler.js
│       ├── models/       # User.js, Instance.js, UsageRecord.js
│       ├── routes/       # authRoutes, instanceRoutes, billingRoutes
│       ├── utils/        # stateMachine.js, billing.js
│       ├── app.js
│       └── server.js
├── postman/
│   └── Mini_Cloud_Console.postman_collection.json
└── README.md
```

## Setup & Run Instructions (from a fresh clone)

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Edit server/.env with your MongoDB Atlas MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

| Method & Path | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Server & MongoDB connection health check |
| `POST /api/auth/register` | Public | Register a new user and return JWT |
| `POST /api/auth/login` | Public | Authenticate user and return JWT |
| `GET /api/auth/me` | Bearer | Get current logged-in user profile |
| `POST /api/instances` | Bearer | Launch instance (enforces max 5 active quota & server pricing) |
| `GET /api/instances` | Bearer | List all instances owned by the logged-in user |
| `GET /api/instances/:id` | Bearer | Get one owned instance + its usage records |
| `POST /api/instances/:id/start` | Bearer | Transition `pending`/`stopped` → `running`, open `UsageRecord` |
| `POST /api/instances/:id/stop` | Bearer | Transition `running` → `stopped`, close `UsageRecord` |
| `POST /api/instances/:id/terminate` | Bearer | Transition to `terminated`, close open `UsageRecord` if running |
| `GET /api/billing/summary` | Bearer | Total cost, active/running counts, per-instance breakdown |

## Postman Test Results (`npx newman run`)
Executed against live Express + MongoDB Atlas: **18/18 requests passed, 35/35 assertions passed (0 failed)** in 11.2s.

| Test Case | Expected Result | Actual Result (from Newman run) |
| --- | --- | --- |
| 1. Health Check (`GET /api/health`) | 200 OK, `success: true`, `db` present | Passed — `200 OK`, `success: true`, `db: "connected"` |
| 2. Register User 1 (`POST /api/auth/register`) | 201 Created, token, no `passwordHash` | Passed — `201 Created`, token returned, `passwordHash` omitted |
| 3. Login User 1 (`POST /api/auth/login`) | 200 OK, sets `{{token}}` | Passed — `200 OK`, `{{token}}` saved |
| 4. Get Me (`GET /api/auth/me`) | 200 OK, current user | Passed — `200 OK`, returned `ada@example.com` |
| 5. Launch Instance (`POST /api/instances`) | 201 Created, `pending`, server price | Passed — `201 Created`, `pending`, `pricePerHour: 2`, `{{instanceId}}` saved |
| 6. List Mine (`GET /api/instances`) | 200 OK, array of owned instances | Passed — `200 OK`, array returned |
| 7. Start Instance (`POST /api/instances/:id/start`) | 200 OK, status `running` | Passed — `200 OK`, status `running` |
| 8. Stop Instance (`POST /api/instances/:id/stop`) | 200 OK, status `stopped` | Passed — `200 OK`, status `stopped` |
| 9. Get One + UsageRecords (`GET /api/instances/:id`) | 200 OK, `usageRecords` non-empty | Passed — `200 OK`, `usageRecords` array present |
| 10. Terminate Instance (`POST /api/instances/:id/terminate`) | 200 OK, status `terminated` | Passed — `200 OK`, status `terminated` |
| 11. Billing Summary (`GET /api/billing/summary`) | 200 OK, summary shape | Passed — `200 OK`, `totalCost`, `activeCount`, `runningCount`, `perInstance` |
| Negative: No Token (`GET /api/instances`) | 401 Unauthorized | Passed — `401 Unauthorized`, `success: false` |
| Negative: Bad ObjectId (`GET /api/instances/not-a-valid-id`) | 400 Bad Request | Passed — `400 Bad Request`, `success: false` |
| Negative: Stop Terminated (`POST /api/instances/:id/stop`) | 400 Bad Request | Passed — `400 Bad Request`, clear error message |
| Negative: Register User 2 | 201 Created (sets `{{tokenUser2}}`) | Passed — `201 Created` |
| Negative: Another User's Instance (`GET /api/instances/:id`) | 404 Not Found | Passed — `404 Not Found`, `success: false` |
| Negative: Quota Check (`POST /api/instances`) | 409 when 5 active (201 if < 5) | Passed — `201 Created` (1 active in fresh DB; `409` verified in Bug Bash) |
| Negative: Billing No Token (`GET /api/billing/summary`) | 401 Unauthorized | Passed — `401 Unauthorized`, `success: false` |

## Screenshots & Demo
- **Demo Video:** *(Add your 2–3 minute Loom/screen-recording link here)*
- **Dashboard:** *(Add screenshot)*
- **Billing Page:** *(Add screenshot)*
- **Quota Error (409):** *(Add screenshot)*
- **Invalid State Transition (400):** *(Add screenshot)*
- **Postman Collection Runner:** *(Add screenshot)*

## Security Notes
- **Password hashing:** Passwords are salted and hashed with `bcryptjs` (`10` rounds); `passwordHash` has `select: false` on the `User` schema and is never returned in API responses.
- **Generic login errors:** Wrong email and wrong password both return `401 Invalid email or password` to prevent account enumeration.
- **Ownership isolation:** Instance queries filter by `{ _id, owner: req.user._id }` and return `404` when missing so another user's resource IDs cannot be probed.
- **Input validation:** `express-validator` enforces `.isString()` on text fields (blocking NoSQL operator injection like `{"$gt": ""}`) and `.isMongoId()` on `:id` params.
- **Server-side authority:** `pricePerHour` and the 5-instance quota are enforced strictly on the server, never trusted from the client.

## Known Limitations
- **JWT stored in `localStorage`:** Vulnerable to XSS compared to `httpOnly` cookies (chosen for simplicity in this SPA).
- **No email verification or password reset:** Accounts are immediately active on registration.
- **No rate limiting:** Auth and instance endpoints do not yet use `express-rate-limit`.
- **Simulated servers:** No real containers or VMs are created; instances are database records.
- **All-time billing only:** `/api/billing/summary` sums all usage records rather than filtering by monthly billing cycles.
- **No automated Jest/Vitest suite:** Verification relies on pure-function Node checks, `vite build`, and the Postman/Newman collection.

## Future Improvements
- Move JWTs to `httpOnly` + `Secure` cookies with CSRF protection.
- Add monthly billing periods and budget alerts (bill-shock guard).
- Add `express-rate-limit` on auth routes and automated unit/integration tests.

## AI Development Experience
- **Antigravity:** Used as a step-by-step tutor and pair-programmer across backend setup, Mongoose modeling, pure state-machine/billing helpers, React frontend, and fresh-clone/Newman verification.
- **Frigga Code0 VS Code Extension:** *(Add your 3–5 real Code0 review/debugging tasks, what you independently verified, and the outcome here.)*
