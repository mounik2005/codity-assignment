# Codity — Distributed Job Scheduler

A production-inspired distributed job scheduling platform built for the Codity AI Tech Assignment.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend API | Node.js 22 + Express 5 |
| Database | PostgreSQL 16 |
| ORM | Prisma 6 |
| Frontend | React 18 + Vite |
| Data Fetching | TanStack Query |
| Validation | Zod |
| Logging | Pino |
| Testing | Vitest + Supertest |

## Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [Docker & Docker Compose](https://www.docker.com/) (for PostgreSQL)
- npm 10+

## Quick Start

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd codity-assignment
```

### 2. Start the database
```bash
docker compose up -d postgres
# Wait for the health check to pass (usually ~5s)
```

### 3. Set up the backend
```bash
cd backend
cp .env.example .env        # Edit .env and set a strong JWT_SECRET
npm install
npm run db:migrate          # Apply all Prisma migrations
npm run db:generate         # Generate Prisma client
npm run db:seed             # (Optional) Load sample data
npm run dev                 # Start the API server on :3000
```

### 4. Set up the frontend
```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev                 # Start Vite dev server on :5173
```

### 5. Run the worker (separate terminal)
```bash
cd backend
npm run dev:worker
```

### 6. Run the scheduler (separate terminal)
```bash
cd backend
npm run dev:scheduler
```

Open **http://localhost:5173** to access the dashboard.
API docs are available at **http://localhost:3000/api/docs**.

## Running Tests

```bash
# Start the test database
docker compose up -d postgres_test

cd backend
cp .env.test.example .env.test
npm test                    # Run all tests once
npm run test:watch          # Watch mode
npm run test:coverage       # With coverage report
```

## Project Structure

```
codity-assignment/
├── backend/                  API server + worker + scheduler
│   ├── src/
│   │   ├── api/              Express app, routes, middleware
│   │   ├── services/         Business logic layer
│   │   ├── worker/           Worker polling loop
│   │   ├── scheduler/        Cron/delayed job scheduler
│   │   ├── db/               Prisma schema, migrations, seed
│   │   └── lib/              Shared utilities
│   └── tests/                Vitest integration tests
├── frontend/                 React + Vite dashboard
│   └── src/
│       ├── api/              Axios client + API modules
│       ├── pages/            Route-level page components
│       ├── components/       Shared UI components
│       ├── hooks/            Custom React hooks
│       └── styles/           Global CSS design system
└── docs/                     Architecture, ER, API, design docs
```

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for the full list.

## Architecture

See [docs/architecture.md](docs/architecture.md).

## ER Diagram

See [docs/er-diagram.md](docs/er-diagram.md).

## API Documentation

Interactive docs: `http://localhost:3000/api/docs`
Static docs: [docs/api.md](docs/api.md)

## Design Decisions

See [docs/design-decisions.md](docs/design-decisions.md).
