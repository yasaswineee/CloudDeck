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
