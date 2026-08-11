# AI Student Success Platform

An AI-powered student success platform for higher education. It helps advisors identify
academically at-risk students early, gives students AI-assisted study tools, and gives
faculty and administrators the reporting they need — built as a full MERN stack application.

## Table of Contents

- [Project Architecture](#project-architecture)
- [Folder Structure](#folder-structure)
- [Installation Guide](#installation-guide)
- [Environment Variables](#environment-variables)
- [Demo Accounts](#demo-accounts)
- [API Documentation](#api-documentation)
- [Database Models](#database-models)
- [AI Features](#ai-features)
- [Security Features](#security-features)
- [Testing Summary](#testing-summary)
- [Deployment Guide (AWS App Runner)](#deployment-guide-aws-app-runner)

## Project Architecture

```
┌──────────────────┐        HTTPS/JSON        ┌───────────────────┐        ┌─────────────┐
│   React (Vite)    │  ───────────────────────▶ │  Express REST API  │ ─────▶ │   MongoDB    │
│  client/src        │ ◀─────────────────────── │  server/            │ ◀───── │  (Atlas /    │
│  Tailwind CSS       │        JWT auth          │  JWT + bcrypt       │        │  in-memory)  │
└──────────────────┘                            └─────────┬─────────┘        └─────────────┘
                                                            │
                                                            ▼
                                                   ┌──────────────────┐
                                                   │   OpenAI API       │
                                                   │  (falls back to    │
                                                   │  mock responses     │
                                                   │  if no key set)     │
                                                   └──────────────────┘
```

- **Frontend**: React 18 + Vite, React Router v6, Tailwind CSS (light/dark mode), Recharts,
  Axios, lucide-react icons, react-hot-toast. Routes are role-gated and code-split with
  `React.lazy`.
- **Backend**: Node.js + Express, layered as `routes → controllers → services/models`.
  JWT authentication with bcrypt password hashing, role-based authorization middleware,
  centralized error handling, rate limiting, Helmet, Mongo sanitization.
- **Database**: MongoDB via Mongoose. In local development, if `MONGODB_URI` is not set, the
  server automatically starts an in-memory MongoDB (via `mongodb-memory-server`) and seeds it
  with realistic demo data — so `npm run dev` works immediately with zero setup. In production,
  point `MONGODB_URI` at MongoDB Atlas (or any MongoDB server).
- **AI layer**: A single `aiService` wraps the OpenAI Chat Completions API. If `OPENAI_API_KEY`
  is not configured, every AI endpoint transparently falls back to a clearly-labeled mock
  response, so the whole app (including every AI feature) works out of the box without an API
  key, and upgrades to live AI the moment a key is added — no code changes required.
- **Risk Prediction**: A deterministic, explainable weighted-scoring engine (`riskService.js`)
  combines attendance rate, quiz average, assignment completion rate, and engagement score into
  a 0–100 risk score and Low/Medium/High classification, with generated advisor recommendations.
  The interface is intentionally simple (four 0–100 inputs → score/level/factors) so it can be
  swapped for a trained ML model later without touching any caller.

## Folder Structure

```
5.3/
├── server/                     # Express API
│   ├── config/                 # DB connection, constants
│   ├── controllers/            # Route handlers (auth, student, advisor, faculty, admin, ai, ...)
│   ├── middleware/              # auth (JWT), role authorization, validation, error handler
│   ├── models/                  # Mongoose schemas (12+ collections)
│   ├── routes/                  # Express routers, one per API group
│   ├── services/                 # aiService, riskService, notificationService
│   ├── seed/                    # Idempotent demo-data seeder
│   ├── utils/                   # asyncHandler, ApiError, token generation, response helpers
│   ├── app.js                   # Express app (middleware pipeline)
│   └── server.js                # Entry point (connect DB → seed → listen)
│
└── client/                     # React (Vite) SPA
    └── src/
        ├── assets/
        ├── components/
        │   ├── common/           # Button/Card/Input/Modal/Table/Pagination/Skeletons/...
        │   └── layout/           # Sidebar, Navbar
        ├── context/              # AuthContext, ThemeContext
        ├── hooks/                # useAuth, useTheme, useDebounce
        ├── layouts/               # AuthLayout, DashboardLayout
        ├── pages/
        │   ├── auth/              # RolePicker, Login, Register, ForgotPassword, ResetPassword
        │   ├── student/           # Student dashboard + 11 feature pages
        │   ├── advisor/           # Advisor dashboard + 8 feature pages
        │   ├── faculty/           # Faculty dashboard + 5 feature pages
        │   ├── admin/             # Admin dashboard + 6 feature pages
        │   ├── shared/            # Notifications/Profile/Settings pages reused across roles
        │   └── errors/            # 404, 500
        ├── routes/                # ProtectedRoute, RoleRoute
        ├── services/               # One Axios-based service module per API group
        ├── styles/                 # Tailwind entry (index.css)
        └── utils/                  # validators, formatters, constants, nav config, toast
```

## Installation Guide

Prerequisites: Node.js 18+ and npm. No local MongoDB installation is required for local
development (an in-memory database is started automatically).

```bash
# 1. Backend
cd server
cp .env.example .env      # edit values if needed (defaults work out of the box)
npm install
npm run dev                # http://localhost:5000 — auto-seeds demo data on first run

# 2. Frontend (in a second terminal)
cd client
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Open `http://localhost:5173`, choose a portal, and sign in with one of the
[demo accounts](#demo-accounts) below. The backend auto-seeds ~18 students, 4 faculty,
2 advisors, 1 admin, all 14 catalog courses, attendance/assignment/quiz/exam history,
risk predictions, study plans, notifications, and certificates.

To reseed from scratch, simply restart the server after clearing `MONGODB_URI` (in-memory DB
resets every restart) or, against a persistent database, run `npm run seed` once (it is a no-op
if data already exists).

## Environment Variables

### `server/.env`

| Variable | Description | Local default |
|---|---|---|
| `PORT` | API port | `5000` |
| `NODE_ENV` | `development` / `production` | `development` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection string. Leave blank locally to auto-start an in-memory DB. **Required in production.** | _(blank)_ |
| `JWT_SECRET` | Secret used to sign JWTs | generated random value |
| `JWT_EXPIRES_IN` | Token lifetime (normal login) | `7d` |
| `JWT_REMEMBER_EXPIRES_IN` | Token lifetime ("Remember me") | `30d` |
| `OPENAI_API_KEY` | Enables live AI responses. Leave blank to use built-in mock AI. | _(blank)_ |
| `OPENAI_MODEL` | OpenAI model id | `gpt-4o-mini` |

### `client/.env`

| Variable | Description | Local default |
|---|---|---|
| `VITE_API_URL` | Base URL of the API | `http://localhost:5000/api` |

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@platform.edu` | `Admin@12345` |
| Advisor | `advisor1@platform.edu` | `Advisor@123` |
| Faculty | `faculty1@platform.edu` | `Faculty@123` |
| Student | `student1@platform.edu` | `Student@123` |

(There are `student1`–`student18`, `faculty1`–`faculty4`, and `advisor1`–`advisor2` — all use
the same password pattern shown above.)

## API Documentation

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

<details>
<summary><strong>Auth</strong> — <code>/api/auth</code></summary>

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Student self-registration |
| POST | `/login` | Public | Login (any role) |
| POST | `/logout` | Public | Logout |
| POST | `/forgot-password` | Public | Request password reset |
| POST | `/reset-password/:token` | Public | Reset password |
| GET | `/me` | ✅ | Current user |
| PUT | `/profile` | ✅ | Update profile |
| PUT | `/change-password` | ✅ | Change password |

</details>

<details>
<summary><strong>Students</strong> — <code>/api/students</code> (role: student)</summary>

`GET /dashboard`, `GET /performance`, `GET /attendance`, `GET /assignments`, `GET /courses`,
`POST /courses/:courseId/enroll`, `GET /certificates`, `GET /risk`

</details>

<details>
<summary><strong>Advisors</strong> — <code>/api/advisors</code> (role: advisor)</summary>

`GET /students`, `GET /students/:studentId`, `GET /risk-predictions`,
`GET /analytics/performance`, `GET /analytics/attendance`, `POST /notes`,
`GET /notes/:studentId`, `POST /meetings`, `GET /meetings`, `PUT /meetings/:id`, `GET /reports`

</details>

<details>
<summary><strong>Faculty</strong> — <code>/api/faculty</code> (role: faculty)</summary>

`GET /courses`, `GET /courses/:courseId/students`, `GET /courses/:courseId/attendance`,
`POST /attendance`, `GET /courses/:courseId/assignments`,
`PUT /assignments/:assignmentId/grade`, `GET /courses/:courseId/grade-analytics`

</details>

<details>
<summary><strong>Courses</strong> — <code>/api/courses</code></summary>

`GET /` , `GET /:id` (any authenticated role) · `POST /`, `PUT /:id` (admin/faculty) ·
`DELETE /:id` (admin)

</details>

<details>
<summary><strong>Notifications</strong> — <code>/api/notifications</code></summary>

`GET /`, `PUT /read-all`, `PUT /:id/read`, `DELETE /:id`

</details>

<details>
<summary><strong>Study Planner</strong> — <code>/api/study-plans</code> (role: student)</summary>

`GET /`, `POST /`, `POST /ai-generate`, `PUT /:id`, `DELETE /:id`

</details>

<details>
<summary><strong>AI</strong> — <code>/api/ai</code></summary>

`POST /tutor`, `POST /resume-review`, `POST /learning-recommendations`,
`POST /career-guidance`, `POST /skill-gap`, `POST /learning-roadmap`,
`POST /explain-concept`, `POST /assignment-help`, `POST /exam-prep`, `POST /quiz-generator`

</details>

<details>
<summary><strong>Admin</strong> — <code>/api/admin</code> (role: admin)</summary>

`GET/POST /users`, `PUT/DELETE /users/:id`, `GET /analytics`,
`POST /notifications/broadcast`, `GET/PUT /settings`

</details>

<details>
<summary><strong>Reports</strong> — <code>/api/reports</code> (role: admin/advisor)</summary>

`GET /students`, `GET /courses`, `GET /risk`, `GET /attendance`

</details>

## Database Models

`User`, `Student`, `Faculty`, `Advisor`, `Course`, `Assignment`, `Attendance`, `Notification`,
`StudyPlan`, `Performance`, `RiskPrediction`, `Certificate`, plus `AdvisorNote` and `Meeting`
to support the advisor notes and meeting-scheduling features.

## AI Features

AI Tutor · AI Study Planner · AI Risk Prediction (rule-based scoring engine) ·
AI Resume Review · AI Learning Recommendations · AI Career Guidance ·
AI Skill Gap Analysis · AI Learning Roadmap · AI Concept Explanation ·
AI Assignment Help · AI Exam Preparation · AI Quiz Generator

All AI text-generation features live behind `services/aiService.js`. With no `OPENAI_API_KEY`
set, every feature returns a clearly-labeled deterministic mock response so the product is fully
demoable offline; set the key to switch every feature to live OpenAI responses instantly.

## Security Features

- **Password hashing** — bcrypt (via `bcryptjs`), salted, never stored or returned in plaintext.
- **JWT authentication** — signed access tokens (`JWT_SECRET`), configurable expiry for normal
  vs. "remember me" sessions (`JWT_EXPIRES_IN`, `JWT_REMEMBER_EXPIRES_IN`).
- **Role-based authorization** — `protect` + `authorize(...roles)` middleware on every
  non-public route; the client mirrors this with `ProtectedRoute` / `RoleRoute` guards so a
  logged-in student can't reach advisor/faculty/admin pages (and vice versa).
- **Session persistence** — token + user stored in `localStorage` ("remember me") or
  `sessionStorage` (default), restored on load via `GET /api/auth/me`; invalid/expired tokens
  are cleared automatically.
- **Rate limiting** — `express-rate-limit` on `/api/auth/*` (50 req / 15 min) and `/api/ai/*`
  (30 req / min) to blunt brute-force and AI-cost abuse.
- **Input sanitization & validation** — `express-mongo-sanitize` strips NoSQL-injection
  operators from input; server-side `validateBody` validation (required fields, email format,
  password strength) on top of client-side form validation.
- **HTTP hardening** — `helmet` security headers, strict `cors` allow-listing `CLIENT_URL` only.
- **Secrets via environment variables** — `JWT_SECRET`, `MONGODB_URI`, `OPENAI_API_KEY` are read
  from `.env` (see `.env.example`), never hard-coded; `.env` is git-ignored.
- **Centralized error handling** — a single error-handling middleware returns consistent,
  non-leaking error responses (stack traces only in `NODE_ENV=development`).

## Testing Summary

Manually verified end-to-end against the running app (backend on `:5000`, frontend on `:5173`,
in-memory MongoDB, mock AI):

| Area | Result |
|---|---|
| `npm install` (root, client, server) | ✅ Installs cleanly |
| `npm run build` (client) | ✅ Vite build succeeds, code-split per route |
| `npm run dev` (client + server) | ✅ Both start, auto-seed runs, no console/runtime errors |
| Registration, duplicate-email rejection | ✅ `POST /api/auth/register` — verified via API |
| Login (student/advisor/faculty/admin) | ✅ All 4 roles verified via API + browser |
| Forgot / reset password | ✅ Full cycle verified: request → dev reset token → reset → re-login with new password |
| Protected routes / role gating | ✅ Unauthenticated and cross-role access blocked |
| Session persistence across reload | ✅ Verified with Playwright (hard reload keeps session) |
| Student dashboard, Courses, AI Hub, Study Planner | ✅ Rendered correctly in headless Chromium, zero console errors |
| Advisor dashboard, Student List, Risk Prediction | ✅ Rendered correctly; risk distribution shows a realistic Low/Medium/High spread |
| AI Tutor (mock mode) | ✅ Returns labeled mock response instantly when `OPENAI_API_KEY` is unset |
| 404 page | ✅ Unknown routes render the custom not-found page |
| REST API smoke tests | ✅ `/api/health`, `/api/students/dashboard`, `/api/students/risk`, `/api/ai/tutor` all return expected payloads |

Not covered by this pass (would need a real OpenAI key / real SMTP / CI): live OpenAI responses,
outbound password-reset emails, and automated unit/integration test suites (none exist yet in
`server/` or `client/` beyond the manual verification above).

## Deployment Guide (AWS App Runner)

Deploy the backend and frontend as two separate App Runner services (or serve the built frontend
from a static host / CloudFront and keep only the API on App Runner).

### Backend (`server/`)

1. Push this repository to GitHub.
2. In AWS App Runner, create a service from your GitHub repo, source directory `server/`.
3. Build command: `npm install`. Start command: `npm start`.
4. Set environment variables: `NODE_ENV=production`, `PORT=8080` (App Runner's expected port,
   or leave default and set App Runner's port mapping to match `PORT`), `MONGODB_URI` (MongoDB
   Atlas connection string), `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL),
   `OPENAI_API_KEY` (optional).
5. Deploy. App Runner gives you an HTTPS URL — this is your API base URL.

### Frontend (`client/`)

1. Create a second App Runner service (or use AWS Amplify Hosting / S3 + CloudFront) from the
   `client/` directory.
2. Build command: `npm install && npm run build`. Start command (App Runner): serve the `dist/`
   folder, e.g. `npx serve -s dist -l $PORT`.
3. Set `VITE_API_URL` to your backend's App Runner URL + `/api` **at build time** (Vite inlines
   env vars during build).
4. Deploy, then update the backend's `CLIENT_URL` to this frontend URL and redeploy the backend
   so CORS allows it.

### Database

Use MongoDB Atlas (free tier is sufficient for a demo). Create a cluster, a database user, and
allow network access from App Runner (or 0.0.0.0/0 for simplicity in a demo), then set that
connection string as `MONGODB_URI` on the backend service.
