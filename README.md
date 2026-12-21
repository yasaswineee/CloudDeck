# Mini Cloud Console

A toy cloud provider dashboard (Frigga Cloud Software Developer Intern assessment) where users register, log in, launch pretend server instances, start/stop/terminate them, and get billed for running time.

## Tech Stack (Part 1: Backend)
- Node.js & Express
- MongoDB & Mongoose
- JWT (`jsonwebtoken`) & `bcryptjs`
- `express-validator`, `cors`, `dotenv`
- `nodemon` (dev)

## Setup (from a fresh clone)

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

## API Endpoints (Planned / Implemented)
- `GET /api/health` - Server health check (Milestone 1)
- `POST /api/auth/register` - Register a new user (Milestone 3)
- `POST /api/auth/login` - Log in and receive a JWT (Milestone 3)
- `GET /api/auth/me` - Get current logged-in user (Milestone 3)
- `POST /api/instances` - Launch a new instance (max 5 non-terminated) (Milestone 5)
- `GET /api/instances` - List your instances (Milestone 5)
- `GET /api/instances/:id` - Get one instance + usage records (Milestone 5)
- `POST /api/instances/:id/start` | `/stop` | `/terminate` - State transitions & usage metering (Milestone 5)
- `GET /api/billing/summary` - Total cost, active/running counts, per-instance breakdown (Part 2, Milestone 1)

## Progress
- [x] Milestone 1: Project setup, Express app, MongoDB connection helper, `/api/health`
- [x] Milestone 2: Mongoose models (`User`, `Instance`, `UsageRecord`) and pricing config
- [x] Milestone 3: Auth routes & JWT middleware
- [x] Milestone 4: Pure `stateMachine.js` & `billing.js` helpers
- [x] Milestone 5: Instance routes (launch + quota, list, get one, start/stop/terminate)
- [x] Milestone 6: Central error handler, validation polish, Postman collection (`/postman`)

### Part 2 (Billing API + React Frontend)
- [x] Milestone 1: `GET /api/billing/summary` + Postman test
- [x] Milestone 2: Vite + Tailwind + Router setup, folder structure, API service
- [x] Milestone 3: `AuthContext` + Login/Register + `ProtectedRoute` + `Navbar`
- [x] Milestone 4: Dashboard (list instances, summary bar, status badges)
- [x] Milestone 5: Launch form + quota error handling
- [x] Milestone 6: Start/Stop/Terminate buttons with confirmation & loading states
- [x] Milestone 7: Billing page
- [x] Milestone 8: Loading/empty/error states pass, responsive check, build verification

## Known Limitations
- **JWT storage in `localStorage`**: Convenient for a student/assessment SPA, but vulnerable to XSS compared to `httpOnly` cookies. Mitigated partially by strict input validation and never rendering untrusted HTML.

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
