# Library Seat + Fees Management (Mobile-First)

Production-ready monorepo with:
- Backend: Node.js + Express + TypeScript + Sequelize + PostgreSQL
- Frontend: Next.js (pages router) + TypeScript + Tailwind + Redux Toolkit
- UX: mobile app-like UI with sticky top bar, fixed bottom tabs, card-based layouts, bottom sheets, large touch targets

## Monorepo Structure

```text
/backend
/frontend
README.md
```

## Features Delivered

- Mobile-first app shell:
  - Sticky top bar with quick actions
  - Fixed bottom tabs: Home, Seats, Students, Alerts
  - Card-first, no dense tables
  - Bottom sheets for create/edit/payment/filter flows
- Seat management:
  - Responsive seat grid (2-4 phone, 4-8 tablet/desktop columns)
  - Assign, move, vacate (transactional)
  - Constraints enforced: no double seat assignment, one active seat per student
- Student onboarding (single form):
  - `name`, `phone`, `timing`, optional `seat`, `fees_total`, `paid_amount`, `fees_from_date`, `fees_to_date`, optional `due_date`
  - timings supported: `fulltime`, `morning`, `noon`, `night`
  - Computed/persisted: `remaining_amount`, `days_left`, `due_status`
- Fees/payments:
  - Student detail summary cards
  - Payment history cards
  - Add payment in bottom sheet
  - Transactional payment + student remaining/due recalculation
- Due status logic:
  - `green`: `days_left > 10`
  - `warn`: `5..10`
  - `red`: `<5` (includes overdue)
- Daily cron (`node-cron`, `0 1 * * *` server time):
  - Recomputes due state for all students
  - Persists notification payload with counts + changed students
  - Alerts page shows latest run + historical notifications
  - Manual trigger supported via `POST /api/notifications/run-now`
- Filters:
  - timing, due status, seat status, unpaid only, due date range, search
- Reports:
  - total students
  - total/occupied/available seats
  - total collected / pending
  - breakdown by timing and due status
- Backend hardening:
  - Helmet, CORS, dotenv, zod validation
  - Pino logging + request logger
  - consistent error format
- PWA-ready frontend:
  - web app manifest
  - installable in production builds
  - service worker via `next-pwa`
  - install prompt button appears when browser emits `beforeinstallprompt`

## API Base URLs

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

## Backend Environment

Copy `backend/.env.example` to `backend/.env`.

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/library_db
SEATS_COUNT=60
```

## Frontend Environment

Copy `frontend/.env.example` to `frontend/.env.local`.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Setup & Run

1. Create PostgreSQL database (`library_db` by default).
2. Install dependencies from repo root:

```bash
npm install
```

3. Run migrations:

```bash
npm --prefix backend run migrate
```

4. Seed default data (seats 1..`SEATS_COUNT`, demo students/payments):

```bash
npm --prefix backend run seed
```

5. Run backend:

```bash
npm --prefix backend run dev
```

6. Run frontend in a second terminal:

```bash
npm --prefix frontend run dev
```

## Scripts

### Root
- `npm run dev:backend`
- `npm run dev:frontend`
- `npm run build`
- `npm run test:backend`
- `npm run test:frontend`
- `npm run test:smoke`

### Backend (`/backend`)
- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run migrate`
- `npm run migrate:down`
- `npm run seed`
- `npm run seed:down`

### Frontend (`/frontend`)
- `npm run dev`
- `npm run build`
- `npm run start`

## Deploy Backend To Vercel

Backend is configured for Vercel Functions under [`backend/api`](backend/api) with cron config in [`backend/vercel.json`](backend/vercel.json).

1. In Vercel, create a new project from this repo.
2. Set **Root Directory** to `backend`.
3. Configure these environment variables in Vercel:
   - `NODE_ENV=production`
   - `DATABASE_URL=<your_postgres_connection_string>`
   - `FRONTEND_URL=<your_frontend_vercel_domain>`
   - `SEATS_COUNT=60` (or your required seat count)
4. Deploy.

CLI alternative:

```bash
npx vercel link --cwd backend
npx vercel --cwd backend --prod
```

Notes:
- Vercel Cron schedule is set to `0 1 * * *` (UTC) and calls `GET /api/cron/due-status`.
- Run migrations against your production database before serving traffic:

```bash
npm --prefix backend run migrate
```

## Backend API Endpoints

- `GET /api/students` (filters + pagination)
- `POST /api/students`
- `GET /api/students/:id`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`

- `GET /api/seats`
- `POST /api/seats`
- `PUT /api/seats/:id`
- `POST /api/seats/:id/assign`
- `POST /api/seats/:id/move`
- `POST /api/seats/:id/vacate`

- `POST /api/payments`
- `GET /api/payments/student/:id`

- `GET /api/reports/summary`

- `GET /api/notifications`
- `GET /api/notifications/latest`
- `POST /api/notifications/run-now`
- `POST /api/notifications/:id/read`

- `GET /api/cron/due-status` (used by Vercel Cron; public endpoint)

## Response Shapes

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {}
  }
}
```

## Cron Behavior

- Local/self-hosted mode (`npm --prefix backend run dev` or `npm --prefix backend run start`):
  - Scheduled every day at `1:00 AM` server time via `node-cron`.
  - Also runs once at backend startup to warm the first notification snapshot.
- Vercel mode:
  - Scheduled by Vercel Cron from `backend/vercel.json` using `GET /api/cron/due-status`.
  - Cron schedules are interpreted in UTC.
- Logs each run with pino.
- You can test it immediately with `POST /api/notifications/run-now` from the Alerts page button.
- Notifications older than 30 days are deleted in each cron run.
