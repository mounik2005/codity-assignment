# Codity — Distributed Job Scheduler
## Collaborator Handoff Document

> **Prepared for**: Team sync after Phase 0 completion
> **Last updated**: 2026-08-24
> **Repo**: https://github.com/mounik2005/codity-assignment

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Repo Structure](#3-repo-structure)
4. [How to Run Locally](#4-how-to-run-locally)
5. [What's Already Done (Phase 0)](#5-whats-already-done-phase-0)
6. [Database Schema (All Entities)](#6-database-schema-all-entities)
7. [Full Roadmap & Phases](#7-full-roadmap--phases)
8. [Bonus Features Planned](#8-bonus-features-planned)
9. [Work Division Suggestion](#9-work-division-suggestion)
10. [Branching Strategy](#10-branching-strategy)
11. [Key Design Decisions](#11-key-design-decisions)
12. [Architecture Overview](#12-architecture-overview)

---

## 1. Project Overview

We're building a **production-inspired distributed job scheduling platform** — think a stripped-down version of Sidekiq, BullMQ, or Temporal. The system allows:

- Users to submit background jobs (immediate, delayed, recurring/cron, batch)
- Multiple **worker processes** to concurrently poll queues, claim jobs atomically, and execute them
- A **dashboard** to monitor queues, inspect jobs, view logs, and manage workers

The assignment is evaluated primarily on:

| Criteria | Marks |
|---|---|
| System Architecture | 20 |
| Database Design | 20 |
| Backend Engineering | 20 |
| Reliability & Concurrency | 15 |
| Frontend & UX | 10 |
| API Design | 5 |
| Documentation | 5 |
| Testing | 5 |

> Engineering quality > feature count. The tricky parts (atomic job claiming, retry logic, heartbeats) matter more than having every feature.

---

## 2. Tech Stack

### Backend
| Tool | Purpose |
|---|---|
| **Node.js 22 + Express 5** | REST API server |
| **PostgreSQL 16** | Primary database (chosen for `SELECT FOR UPDATE SKIP LOCKED`, partial indexes, JSONB) |
| **Prisma 6** | ORM + migrations (schema-first, type-safe) |
| **Zod** | Runtime request validation |
| **jsonwebtoken + bcryptjs** | JWT auth + password hashing |
| **Pino** | Structured JSON logging |
| **pino-http** | HTTP request logging middleware |
| **node-cron** | Cron expression evaluation for recurring jobs |
| **ws** | WebSocket server (stretch goal) |
| **swagger-jsdoc + swagger-ui-express** | Auto-generated OpenAPI docs at `/api/docs` |
| **express-rate-limit** | API rate limiting |
| **helmet** | Security headers |
| **cors** | Cross-origin requests |
| **dotenv** | Environment variable loading |

### Backend Dev Tools
| Tool | Purpose |
|---|---|
| **Vitest** | Unit + integration test runner |
| **Supertest** | HTTP integration testing |
| **nodemon** | Auto-restart on file changes in dev |
| **ESLint + Prettier** | Linting + formatting |

### Frontend
| Tool | Purpose |
|---|---|
| **React 18 + Vite** | SPA framework + dev server |
| **React Router v7** | Client-side routing |
| **TanStack Query (React Query v5)** | Server state management + polling |
| **Axios** | HTTP client |
| **Recharts** | Charts for metrics/throughput |
| **Radix UI** | Accessible headless UI primitives (dialogs, dropdowns, tabs) |
| **Lucide React** | Icon set |
| **date-fns** | Date formatting |

---

## 3. Repo Structure

```
codity-assignment/
├── backend/                        ← Node.js API + Worker + Scheduler
│   ├── prisma/
│   │   └── schema.prisma           ← COMPLETE DB schema (all 12+ entities)
│   ├── src/
│   │   ├── config.js               ← All env vars in one place
│   │   ├── index.js                ← Server entry point (graceful shutdown)
│   │   ├── api/
│   │   │   ├── app.js              ← Express app (middleware + routes wired)
│   │   │   ├── swagger.js          ← OpenAPI spec config
│   │   │   ├── middleware/
│   │   │   │   ├── auth.js         ← JWT verify + RBAC role check
│   │   │   │   ├── errorHandler.js ← Global error → JSON response
│   │   │   │   └── requestLogger.js← Pino HTTP request logging
│   │   │   └── routes/             ← All route files (stubs, to be implemented)
│   │   │       ├── auth.routes.js
│   │   │       ├── orgs.routes.js
│   │   │       ├── projects.routes.js
│   │   │       ├── queues.routes.js
│   │   │       ├── jobs.routes.js
│   │   │       ├── workers.routes.js
│   │   │       ├── dlq.routes.js
│   │   │       ├── workflows.routes.js
│   │   │       └── metrics.routes.js
│   │   ├── db/
│   │   │   └── client.js           ← Singleton Prisma client
│   │   ├── lib/
│   │   │   ├── errors.js           ← Typed API error classes
│   │   │   ├── logger.js           ← Pino logger singleton
│   │   │   └── validate.js         ← Zod validation helper
│   │   ├── services/               ← (to be built) business logic
│   │   ├── worker/                 ← (to be built) worker polling loop
│   │   └── scheduler/              ← (to be built) cron/delayed job scheduler
│   ├── tests/
│   │   ├── setup/
│   │   │   ├── global.js           ← One-time test DB setup
│   │   │   └── each.js             ← Per-test env loading
│   │   └── smoke.test.js           ← ✅ 3 tests passing
│   ├── .env.example                ← Copy to .env and fill secrets
│   ├── .env.test.example           ← Copy to .env.test
│   ├── eslint.config.js
│   ├── .prettierrc
│   ├── vitest.config.js
│   └── package.json
│
├── frontend/                       ← React + Vite dashboard
│   ├── src/
│   │   ├── main.jsx                ← Entry point (TanStack Query + Router setup)
│   │   ├── App.jsx                 ← Route definitions
│   │   ├── api/
│   │   │   └── client.js           ← Axios instance (JWT injection, 401 redirect)
│   │   ├── pages/                  ← (stubs) LoginPage, OverviewPage, etc.
│   │   ├── layouts/
│   │   │   └── DashboardLayout.jsx ← (stub) sidebar + nav wrapper
│   │   ├── components/             ← (to be built) shared UI components
│   │   ├── hooks/                  ← (to be built) custom React hooks
│   │   └── styles/
│   │       └── index.css           ← Global CSS design system (dark theme)
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── architecture.md             ← System diagram + job state machine
│   └── design-decisions.md        ← 8 documented design decisions
│
├── docker-compose.yml              ← PostgreSQL dev (port 5432) + test (port 5433)
├── .gitignore                      ← node_modules, .env, generated/ excluded
├── .gitattributes                  ← LF line endings for cross-platform dev
└── README.md                       ← Full local setup instructions
```

---

## 4. How to Run Locally

### Prerequisites
- Node.js 20+ and npm
- Docker + Docker Compose

### Steps

```bash
# 1. Clone
git clone https://github.com/mounik2005/codity-assignment.git
cd codity-assignment

# 2. Start PostgreSQL (dev + test databases)
docker compose up -d postgres postgres_test

# 3. Set up backend
cd backend
cp .env.example .env          # open .env and set a strong JWT_SECRET
npm install
npm run db:generate           # generate Prisma client
npm run db:migrate            # apply schema migrations to dev DB
npm run dev                   # API server starts on http://localhost:3000

# 4. Set up frontend (new terminal)
cd ../frontend
cp .env.example .env
npm install
npm run dev                   # Vite dev server on http://localhost:5173

# 5. Run tests (new terminal)
cd backend
npm test                      # 3 smoke tests pass (no DB needed)
```

### URLs
| Service | URL |
|---|---|
| Frontend dashboard | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| API documentation (Swagger) | http://localhost:3000/api/docs |
| Health check | http://localhost:3000/health |

### npm scripts (backend)
```bash
npm run dev              # API server with hot reload
npm run dev:worker       # Worker service with hot reload
npm run dev:scheduler    # Scheduler service with hot reload
npm test                 # Run all tests
npm run test:coverage    # With coverage report
npm run db:migrate       # Apply new migrations
npm run db:seed          # Load sample data
npm run db:studio        # Open Prisma Studio (DB GUI)
npm run lint             # Check code style
npm run format           # Auto-format with Prettier
```

---

## 5. What's Already Done (Phase 0)

### ✅ Project Scaffold
- Monorepo structure with `backend/`, `frontend/`, `docs/`
- Separate `package.json` files for both projects
- `.gitignore`, `.gitattributes` (LF line endings)
- Docker Compose with dev + test PostgreSQL databases

### ✅ Backend Foundation
- Express 5 app with all middleware wired: security (Helmet), CORS, rate limiting, JSON parsing
- Request logger (Pino HTTP) with auto-generated request IDs
- Global error handler converting all errors to `{ error: { code, message, details } }` JSON
- Typed error class hierarchy: `BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `TooManyRequestsError`
- JWT authentication middleware (`authenticate`) + RBAC role check factory (`requireOrgRole`)
- Zod validation helper (`validate()`) with shared schemas for pagination, IDs, cron
- Singleton Prisma client with connection pooling and query logging
- Centralized config module (all env vars in one place, validated at startup)
- Server entry point with DB health check before accepting traffic + graceful SIGTERM shutdown
- Swagger/OpenAPI setup — docs auto-generated from JSDoc comments, served at `/api/docs`
- All route files stubbed and wired (`auth`, `orgs`, `projects`, `queues`, `jobs`, `workers`, `dlq`, `workflows`, `metrics`)

### ✅ Database Schema (Prisma)
Full schema with all 12+ entities — see [Section 6](#6-database-schema-all-entities) below.
Schema validated: `prisma validate` ✓
Prisma client generated ✓

### ✅ Frontend Foundation
- React 18 + Vite, React Router v7
- TanStack Query configured (30s polling interval, 15s stale time, retry with backoff)
- Axios client with JWT injection from localStorage + auto-redirect on 401
- All page routes defined: login, register, overview, queues, jobs, workers, DLQ
- Dark theme CSS design system (Inter font, indigo primary, full color token set)
- Frontend builds clean in < 300ms ✓

### ✅ Tests
- **3 smoke tests passing** (no DB required):
  - `GET /health` returns 200
  - Unknown routes return 404 with structured error
  - All error responses are JSON

### ✅ Documentation
- `docs/architecture.md` — Mermaid diagrams: system topology, job state machine, atomic claiming SQL
- `docs/design-decisions.md` — 8 decisions documented (PostgreSQL choice, Prisma, SKIP LOCKED, heartbeats, etc.)
- `README.md` — full local setup guide

### ✅ Git
- Initial commit: 61 files pushed to `main`
- Branch: `main` (currently the only branch)

---

## 6. Database Schema (All Entities)

The full schema is in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma). Here's a summary:

### Entity Map

```
users ──────────────── org_members ──── organizations
                              │                │
                              ▼                ▼
                           (role)          projects
                                               │
                                               ▼
                      retry_policies ───── queues ──── workers ── worker_heartbeats
                                               │
                                      ┌────────┴────────┐
                                      ▼                 ▼
                                   jobs            workflows
                                      │
                    ┌─────────────────┼──────────────────┐
                    ▼                 ▼                  ▼
             job_executions    scheduled_jobs    dead_letter_queue
                    │
                    ▼
                job_logs
```

### Entities & Key Fields

| Entity | Key Fields |
|---|---|
| `users` | id, email (unique), password_hash, name |
| `organizations` | id, name, slug (unique) |
| `org_members` | user_id, org_id, **role** (OWNER/ADMIN/MEMBER) |
| `projects` | id, org_id, name, slug |
| `retry_policies` | id, **strategy** (FIXED/LINEAR/EXPONENTIAL), max_attempts, initial_delay_ms, max_delay_ms |
| `queues` | id, project_id, retry_policy_id, name, **priority** (1–10), **max_concurrency**, **is_paused** |
| `workers` | id, queue_id, hostname, pid, **status** (ACTIVE/IDLE/DEAD), last_seen_at |
| `worker_heartbeats` | id, worker_id, timestamp |
| `jobs` | id, queue_id, name, **payload** (JSONB), **status**, priority, idempotency_key, scheduled_at, attempt_count, max_attempts, cron_expression, webhook_url, worker_id |
| `job_executions` | id, job_id, worker_id, attempt_number, **status**, started_at, finished_at, duration_ms, error_message |
| `job_logs` | id, execution_id, **level** (DEBUG/INFO/WARN/ERROR), message, metadata (JSONB), timestamp |
| `scheduled_jobs` | id, job_id (1:1), cron_expression, timezone, next_run_at, last_run_at, is_active |
| `dead_letter_queue` | id, job_id (1:1), queue_id, original_payload (JSONB), failed_at, reason, attempt_count |
| `workflows` | id, name, project_id, **status** (PENDING/RUNNING/COMPLETED/FAILED) |

### Key Indexes (for performance)
```sql
-- Core queue-polling index (used by workers every 500ms)
INDEX ON jobs(queue_id, status, priority DESC, scheduled_at ASC)

-- Scheduler index (used every 10s to find due jobs)
INDEX ON jobs(status, scheduled_at)
INDEX ON scheduled_jobs(next_run_at, is_active)

-- Idempotency (prevents duplicate job submission)
UNIQUE INDEX ON jobs(queue_id, idempotency_key)  -- partial: WHERE key IS NOT NULL

-- Worker health monitoring
INDEX ON worker_heartbeats(worker_id, timestamp DESC)
```

### Job Status Flow
```
QUEUED → CLAIMED → RUNNING → COMPLETED
                           ↘ FAILED → (retry) → QUEUED
                                    → (max attempts) → DEAD → dead_letter_queue
QUEUED → CANCELLED
```

---

## 7. Full Roadmap & Phases

### ✅ Phase 0 — Project Setup (DONE)
Everything in Section 5 above.

---

### 🔲 Phase 1 — DB Schema & Migrations
> Status: Schema written, **migration not yet run** (needs Docker + `npm run db:migrate`)

- [x] Write complete Prisma schema
- [x] Validate schema (`prisma validate` ✓)
- [x] Generate Prisma client
- [ ] Run first migration (`npm run db:migrate`)
- [ ] Write seed script with sample data
- [ ] ER diagram in `docs/er-diagram.md`

---

### 🔲 Phase 2 — Auth & Multi-tenancy APIs
Endpoints to build in `src/api/routes/`:

```
POST   /api/v1/auth/register          Register new user
POST   /api/v1/auth/login             Login, returns JWT
GET    /api/v1/auth/me                Get current user

POST   /api/v1/organizations          Create org
GET    /api/v1/organizations          List orgs for current user
GET    /api/v1/organizations/:id      Get single org
POST   /api/v1/organizations/:id/members   Invite member
PATCH  /api/v1/organizations/:id/members/:userId  Update role

POST   /api/v1/projects               Create project (scoped to org)
GET    /api/v1/projects               List projects
GET    /api/v1/projects/:id           Get single project

POST   /api/v1/queues                 Create queue (scoped to project)
GET    /api/v1/queues                 List queues
GET    /api/v1/queues/:id             Get queue + stats
PATCH  /api/v1/queues/:id             Update queue config
DELETE /api/v1/queues/:id             Delete queue
PATCH  /api/v1/queues/:id/pause       Pause queue
PATCH  /api/v1/queues/:id/resume      Resume queue
```

Services to write in `src/services/`:
- `auth.service.js` — register, login, token generation
- `org.service.js` — CRUD + membership
- `project.service.js` — CRUD
- `queue.service.js` — CRUD + pause/resume

---

### 🔲 Phase 3 — Job Submission APIs

```
POST   /api/v1/queues/:id/jobs        Submit job (immediate/delayed/cron/webhook)
POST   /api/v1/queues/:id/jobs/batch  Submit batch of jobs
GET    /api/v1/queues/:id/jobs        List jobs (filter: status, date; paginated)
GET    /api/v1/jobs/:id               Get job + all executions + logs
POST   /api/v1/jobs/:id/cancel        Cancel queued/scheduled job
POST   /api/v1/jobs/:id/retry         Manually retry a failed job
GET    /api/v1/queues/:id/stats       Queue statistics (counts by status)
```

Job types:
- **Immediate**: no `scheduled_at`, status = `QUEUED`
- **Delayed**: `scheduled_at` = future time, status = `SCHEDULED`
- **Cron/Recurring**: `cron_expression` field → creates `scheduled_jobs` record
- **Batch**: array of job payloads in one transaction
- **Webhook**: `webhook_url` in payload → worker POSTs to that URL

Idempotency: if `idempotency_key` already exists for that queue, return existing job (don't create duplicate).

---

### 🔲 Phase 4 — Worker Service ⚠️ MOST CRITICAL PHASE

File: `src/worker/index.js`

```
Worker startup:
  1. Register in workers table (hostname, pid)
  2. Start polling loop (every 500ms)
  3. Start heartbeat sender (every 5s)
  4. Listen for SIGTERM → graceful shutdown

Polling loop:
  1. Check how many jobs are currently running for this queue
  2. If running_count < max_concurrency → try to claim a job
  3. Claiming (ATOMIC — must use transaction + FOR UPDATE SKIP LOCKED):
       BEGIN;
       SELECT id FROM jobs WHERE queue_id=$1 AND status='QUEUED'
         AND (scheduled_at IS NULL OR scheduled_at <= NOW())
       ORDER BY priority DESC, created_at ASC LIMIT 1
       FOR UPDATE SKIP LOCKED;
       UPDATE jobs SET status='CLAIMED', claimed_at=NOW(), worker_id=$2 WHERE id=$selected;
       COMMIT;
  4. Execute the job (mock handler or HTTP webhook)
  5. On success: update status=COMPLETED, write job_execution record
  6. On failure: check retry policy, re-queue or send to DLQ

Stale job recovery (background task every 30s):
  - Find jobs WHERE status='RUNNING' AND worker's last heartbeat > stale_threshold
  - Re-queue those jobs (increment attempt_count)
```

---

### 🔲 Phase 5 — Retry Logic & Dead Letter Queue

Retry strategies (computed in `src/services/retry.service.js`):
```js
// FIXED:       delay = initial_delay_ms
// LINEAR:      delay = initial_delay_ms * attempt_count
// EXPONENTIAL: delay = min(initial_delay_ms * 2^attempt_count, max_delay_ms)
```

Flow on job failure:
1. Read queue's `retry_policy`
2. If `attempt_count < max_attempts`: compute `next_scheduled_at`, set status back to `QUEUED`
3. If `attempt_count >= max_attempts`: insert into `dead_letter_queue`, set status = `DEAD`
4. Write a `job_execution` record for every attempt
5. Write `job_log` entries during execution

DLQ endpoints:
```
GET    /api/v1/queues/:id/dlq         List DLQ entries for a queue
POST   /api/v1/dlq/:id/retry          Move back to QUEUED
DELETE /api/v1/dlq/:id                Discard permanently
```

---

### 🔲 Phase 6 — Scheduler Service

File: `src/scheduler/index.js`

```
Scheduler tick (every 10 seconds):
  1. Find delayed jobs: WHERE status='SCHEDULED' AND scheduled_at <= NOW()
     → Update to status='QUEUED'

  2. Find due cron jobs: SELECT FROM scheduled_jobs WHERE next_run_at <= NOW() AND is_active=true
     → Enqueue a new job instance (INSERT into jobs)
     → Update next_run_at to next cron tick
     → Use optimistic locking to prevent double-scheduling:
         UPDATE scheduled_jobs SET next_run_at=$next WHERE id=$id AND next_run_at=$old RETURNING id
```

---

### 🔲 Phase 7 — React Dashboard

Pages to build in `src/pages/`:

| Page | Route | What it shows |
|---|---|---|
| Login | `/login` | Email/password form, JWT stored to localStorage |
| Register | `/register` | Sign up form |
| Overview | `/app/overview` | Queue health cards, active workers count, job throughput chart |
| Queues | `/app/queues` | List queues, create/edit, pause/resume toggle |
| Jobs | `/app/jobs` | Paginated job table, filter by status/queue/date |
| Job Detail | `/app/jobs/:id` | Execution history, logs viewer, retry button |
| Workers | `/app/workers` | List workers, heartbeat timestamp, health badge |
| DLQ | `/app/dlq` | Dead-lettered jobs, retry/discard actions |

Tech approach:
- TanStack Query `refetchInterval` for live polling (5–30s depending on page)
- Recharts `<LineChart>` / `<AreaChart>` for throughput on Overview page
- CSS Modules for component scoping

---

### 🔲 Phase 8 — Documentation & Diagrams (ongoing)
- [ ] ER diagram (`docs/er-diagram.md`) — Mermaid
- [ ] OpenAPI comments on every route (auto-generates Swagger UI)
- [ ] Add more entries to `docs/design-decisions.md` as decisions are made
- [ ] Final `README.md` polish

---

### 🔲 Phase 9 — Tests (critical paths)

Priority order:
1. **Atomic claiming** — two workers, one job → only one executes it
2. **Retry + DLQ** — job fails N times → lands in DLQ with correct attempt count
3. **Retry backoff** — correct delay computed for each strategy
4. **Auth** — protected routes reject missing/invalid tokens
5. **Job submission** — all job types create correct DB records
6. **API validation** — bad inputs return structured 400 errors
7. **Heartbeat + stale recovery** — orphaned jobs get re-queued

---

### 🔲 Phase 10 — Bonus Features (if time allows)

| Feature | Complexity | Plan |
|---|---|---|
| **WebSocket live updates** | Low | Replace polling on frontend with `ws` server on backend; push queue/worker events |
| **RBAC** | Medium | Already in schema (OWNER/ADMIN/MEMBER); enforce in route middleware |
| **Rate limiting** | Low | Already installed (`express-rate-limit`); add per-queue rate limits |
| **Workflow dependencies** | High | `depends_on_job_id` already in jobs schema; scheduler checks parent status before enqueuing |

---

## 8. Bonus Features Planned

We've decided to attempt these bonus features (in priority order):

1. ✅ **Basic RBAC** — schema already has roles; middleware factory `requireOrgRole()` is written
2. ✅ **Rate limiting** — `express-rate-limit` already installed and applied globally
3. 🔲 **Workflow dependencies** — `depends_on_job_id` and `Workflow` model already in schema
4. 🔲 **WebSocket live updates** — after dashboard polling is working

---

## 9. Work Division Suggestion

### Option A — Backend / Frontend Split

| Person | Owns |
|---|---|
| **Person A** | Backend: Phases 2–6 (APIs, worker, scheduler, retry, DLQ) + Phase 9 (tests) |
| **Person B** | Frontend: Phase 7 (all dashboard pages + components + charts) |

Both: Phase 8 (docs), Phase 10 (bonus features)

### Option B — Vertical Slices

| Person | Owns |
|---|---|
| **Person A** | Auth + Orgs + Projects + Queues (Phase 2) + Login/Queue UI |
| **Person B** | Jobs + Worker + Scheduler + Retry/DLQ (Phases 3–6) + Job/Worker/DLQ UI |

> Recommended: **Option A** — cleaner boundary, less coordination needed.

---

## 10. Branching Strategy

```
main        ← stable, always deployable; only merge via PR from dev
dev         ← integration branch; all feature PRs target here
feature/*   ← short-lived feature branches (e.g. feature/auth-api)
fix/*       ← bugfix branches
```

### Rules
- **Never push directly to `main`** — always PR → `dev` first
- Keep feature branches short-lived (merge within 2 days max)
- The most conflict-prone shared files are: `schema.prisma`, `docker-compose.yml`, `README.md` — coordinate on these via chat before changing

### Workflow
```bash
# Start new feature
git checkout dev
git pull origin dev
git checkout -b feature/auth-api

# ... do work, commit often ...

git push origin feature/auth-api
# Open PR → dev on GitHub
# Partner reviews → merge
# Both pull dev before starting next feature
git checkout dev && git pull origin dev
```

---

## 11. Key Design Decisions

(Full doc: [`docs/design-decisions.md`](docs/design-decisions.md))

| Decision | What we chose | Why |
|---|---|---|
| **Database** | PostgreSQL 16 | Only DB with `FOR UPDATE SKIP LOCKED` + partial indexes + JSONB — all critical for this system |
| **ORM** | Prisma | Schema-first, great migrations for collaboration, type-safe client |
| **Atomic claiming** | `SELECT FOR UPDATE SKIP LOCKED` in a DB transaction | Prevents any two workers from executing the same job without needing Redis/external locks |
| **Primary keys** | CUID (not UUID or int) | URL-safe, monotonically increasing (better B-tree performance than random UUIDs) |
| **Worker crash recovery** | Heartbeat table + stale detection background task | Worker crash leaves job stuck in RUNNING; stale check re-queues it |
| **Idempotency** | Optional `idempotency_key` per job, unique per queue | Prevents duplicate jobs when clients retry failed HTTP requests |
| **Architecture** | 3 Node processes (API, worker, scheduler) sharing 1 DB | Simple to run locally, easy to scale horizontally (run multiple workers) |
| **Frontend state** | TanStack Query for all server state | Built for polling/caching/refetch — perfect for a live dashboard |

---

## 12. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser                                  │
│   React Dashboard (Vite, :5173)                             │
│   TanStack Query polls /api/v1/* every 5–30s                │
└──────────────────────────┬──────────────────────────────────┘
                           │ REST (HTTPS)
┌──────────────────────────▼──────────────────────────────────┐
│                  Express API Server (:3000)                  │
│  JWT auth │ Rate limiting │ Validation │ Swagger at /api/docs│
└──────┬───────────────────────────────────────┬──────────────┘
       │ Prisma ORM                            │
┌──────▼───────────────────────────────────────▼──────────────┐
│                   PostgreSQL 16                              │
│  jobs │ queues │ workers │ executions │ logs │ DLQ          │
└──────────────────────────┬──────────────────────────────────┘
                           │ SELECT FOR UPDATE SKIP LOCKED
┌──────────────────────────▼──────────────────────────────────┐
│              Worker Service(s) (1 or more)                   │
│  Poll → Claim → Execute → Heartbeat → Report                 │
└─────────────────────────────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                  Scheduler Service                           │
│  Evaluates cron expressions, triggers delayed jobs (10s tick)│
└─────────────────────────────────────────────────────────────┘
```

### Job Lifecycle State Machine
```
[submit] ──► QUEUED ──► CLAIMED ──► RUNNING ──► COMPLETED
                 ▲                        │
                 │   (retry w/ backoff)   ├──► FAILED
                 └────────────────────────┘
                                          │
                              (max retries exceeded)
                                          │
                                          ▼
                                        DEAD ──► dead_letter_queue
```

---

## What To Do Next

1. **Clone the repo** and follow [Section 4](#4-how-to-run-locally) to get running locally
2. **Start Docker** and run `npm run db:migrate` in `backend/` to create all tables
3. **Coordinate which Phase 2 tasks each person takes** (or decide on Option A/B split from Section 9)
4. **Create a `dev` branch** from `main` before starting any feature work:
   ```bash
   git checkout -b dev
   git push -u origin dev
   ```

---

*Questions? Ping your collaborator. All design decisions are documented in [`docs/design-decisions.md`](docs/design-decisions.md).*
