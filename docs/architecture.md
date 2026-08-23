# Architecture — Distributed Job Scheduler

## System Overview

```mermaid
graph TB
    subgraph Client ["Browser / Client"]
        UI[React Dashboard<br/>:5173]
    end

    subgraph Backend ["Backend Processes"]
        API[Express API Server<br/>:3000]
        WKR[Worker Service<br/>polls queues]
        SCH[Scheduler Service<br/>cron + delayed jobs]
    end

    subgraph DB ["PostgreSQL 16"]
        PG[(Database)]
    end

    UI -->|REST + polling| API
    API -->|Prisma ORM| PG
    WKR -->|SELECT FOR UPDATE SKIP LOCKED| PG
    SCH -->|UPDATE next_run_at| PG
    WKR -->|heartbeats| PG
```

## Component Responsibilities

| Component | Responsibility |
|---|---|
| **API Server** | Handles all REST API requests; auth, CRUD, pagination, validation |
| **Worker Service** | Polls queues; atomically claims and executes jobs; sends heartbeats |
| **Scheduler Service** | Evaluates cron expressions; enqueues recurring jobs; triggers delayed jobs |
| **Dashboard** | React SPA that polls the API for live data; job explorer, metrics, worker monitor |

## Job Lifecycle

```mermaid
stateDiagram-v2
    [*] --> QUEUED : Job submitted
    [*] --> SCHEDULED : Delayed / cron job
    SCHEDULED --> QUEUED : Scheduler tick fires
    QUEUED --> CLAIMED : Worker polls + atomic claim
    CLAIMED --> RUNNING : Worker begins execution
    RUNNING --> COMPLETED : Execution success
    RUNNING --> FAILED : Execution error (attempts < max)
    FAILED --> QUEUED : Retry scheduled (backoff delay)
    FAILED --> DEAD : Max attempts exhausted
    DEAD --> [*] : Moved to Dead Letter Queue
    RUNNING --> QUEUED : Worker stale / heartbeat timeout
    QUEUED --> CANCELLED : Manual cancellation
```

## Atomic Job Claiming

The most critical concurrency property: two workers must never execute the same job.

```sql
BEGIN;

-- SKIP LOCKED: other concurrent workers skip rows locked by this transaction
SELECT id FROM jobs
WHERE queue_id = $1
  AND status = 'QUEUED'
  AND (scheduled_at IS NULL OR scheduled_at <= NOW())
ORDER BY priority DESC, created_at ASC
LIMIT 1
FOR UPDATE SKIP LOCKED;

-- Immediately claim the selected job
UPDATE jobs
SET status = 'CLAIMED', claimed_at = NOW(), worker_id = $2
WHERE id = $selected_id;

COMMIT;
```

## Retry Strategies

| Strategy | Formula |
|---|---|
| Fixed | `delay = initial_delay_ms` |
| Linear | `delay = initial_delay_ms × attempt_count` |
| Exponential | `delay = min(initial_delay_ms × 2^attempt_count, max_delay_ms)` |
