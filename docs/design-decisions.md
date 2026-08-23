# Design Decisions

This document records the major technical trade-offs and design decisions made during development. Each entry explains what was decided, why, and what alternatives were considered.

---

## 1. PostgreSQL over MySQL

**Decision**: Use PostgreSQL 16 as the database.

**Rationale**:
- `SELECT FOR UPDATE SKIP LOCKED` — the standard atomic job-claiming technique. Both PG and MySQL 8+ support this, but PostgreSQL's implementation is more mature.
- **Partial indexes** — `CREATE INDEX ON jobs(status) WHERE status IN ('QUEUED', 'SCHEDULED')` dramatically speeds up queue polling without indexing completed/dead jobs. MySQL does not support true partial indexes.
- **JSONB** — job payloads and execution logs benefit from structured JSON with indexable fields. PostgreSQL's JSONB is far more capable than MySQL's JSON type.
- **Advisory locks** — `pg_try_advisory_lock()` enables distributed locking for the scheduler without an external service like Redis.
- **LISTEN/NOTIFY** — future WebSocket push without polling (Phase 10 stretch goal).

**Alternative considered**: MySQL 8 — rejected due to lack of partial indexes and weaker JSON support.

---

## 2. Prisma as ORM

**Decision**: Use Prisma as the primary ORM, with raw SQL via `prisma.$queryRaw` for performance-critical queries.

**Rationale**:
- Schema-first design (schema.prisma) is the single source of truth for the data model.
- Prisma Migrate provides a versioned migration history — essential for two collaborators sharing a DB schema.
- Type-safe client reduces runtime errors.
- For the atomic claiming query (`FOR UPDATE SKIP LOCKED`), Prisma's `$queryRaw` is used to drop down to SQL — Prisma does not yet support row-level locking in its fluent API.

**Alternative considered**: Knex (query builder) — more flexible but more verbose; no schema-as-code.

---

## 3. Atomic Job Claiming with SKIP LOCKED

**Decision**: Use `SELECT FOR UPDATE SKIP LOCKED` inside a DB transaction for job claiming.

**Rationale**:
- The only correct way to prevent duplicate job execution without an external lock service.
- `SKIP LOCKED` (vs `FOR UPDATE` alone) prevents worker starvation — workers skip locked rows and try the next available job, rather than waiting for the lock to release.
- Alternative: Redis-based distributed locks (e.g. Redlock) — adds operational complexity (Redis dependency); unnecessary since PostgreSQL can serve both storage and locking.

---

## 4. Worker Heartbeat + Stale Job Recovery

**Decision**: Workers emit heartbeats every N seconds; a background task detects stale workers and re-queues their jobs.

**Rationale**:
- Without heartbeats, a crashed worker would leave jobs stuck in RUNNING/CLAIMED forever.
- Heartbeat interval: 5s; stale threshold: 15s (3× interval) — provides 2 missed heartbeats before declaring a worker dead.
- On stale detection: increment `attempt_count`, set status back to QUEUED, clear `worker_id`.

---

## 5. Single Service vs. Microservices

**Decision**: Three Node processes sharing one database (API server, worker, scheduler) rather than microservices.

**Rationale**:
- The assignment is a portfolio/internship project — operational simplicity matters more than horizontal scaling.
- All three processes use the same Prisma schema and DB — no inter-service communication needed.
- Easy to run locally with three `npm run dev:*` commands.
- The architecture is designed to scale horizontally (multiple workers) while remaining operationally simple.

---

## 6. TanStack Query for Frontend State

**Decision**: Use TanStack Query (React Query) for all server state, rather than Redux or Zustand.

**Rationale**:
- Dashboard data is almost entirely server state (queues, jobs, workers) — TanStack Query excels at exactly this use case.
- Built-in polling with `refetchInterval`, cache invalidation, loading/error states.
- Eliminates the need for a separate state management library for server data.
- Zustand/Redux are reserved for pure client state (e.g., UI preferences, selected filters).

---

## 7. Idempotency Keys

**Decision**: Support optional `idempotency_key` on job submission; enforce uniqueness per queue.

**Rationale**:
- Prevents duplicate jobs when clients retry a failed HTTP request.
- Unique constraint: `(queue_id, idempotency_key)` with a partial index `WHERE idempotency_key IS NOT NULL`.
- On duplicate key: return the existing job with `200 OK` rather than `409 Conflict`.

---

## 8. CUID vs UUID for Primary Keys

**Decision**: Use CUID2 (via Prisma's `@default(cuid())`) instead of UUID.

**Rationale**:
- CUIDs are URL-safe (no hyphens in the standard format) and monotonically increasing within a timestamp, which is better for B-tree index performance than random UUIDs.
- Shorter than UUID v4 (24 chars vs 36).
- Alternative: auto-increment integer IDs — rejected because they expose record counts and make multi-region sharding harder.
