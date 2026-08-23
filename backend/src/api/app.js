import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

import { config } from '../config.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { swaggerSpec } from './swagger.js';

// ─── Route Imports ─────────────────────────────────────────────────────────
import authRouter from './routes/auth.routes.js';
import orgsRouter from './routes/orgs.routes.js';
import projectsRouter from './routes/projects.routes.js';
import queuesRouter from './routes/queues.routes.js';
import jobsRouter from './routes/jobs.routes.js';
import workersRouter from './routes/workers.routes.js';
import dlqRouter from './routes/dlq.routes.js';
import workflowsRouter from './routes/workflows.routes.js';
import metricsRouter from './routes/metrics.routes.js';

const app = express();

// ─── Security & Parsing ───────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'X-Idempotency-Key'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Request Logging ──────────────────────────────────────────────────────
app.use(requestLogger);

// ─── Global Rate Limiting ─────────────────────────────────────────────────
app.use(
  '/api/',
  rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMaxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests, please try again later.',
      },
    },
  })
);

// ─── Health Check ─────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── API Docs ─────────────────────────────────────────────────────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── API Routes ───────────────────────────────────────────────────────────
const v1 = express.Router();

v1.use('/auth', authRouter);
v1.use('/organizations', orgsRouter);
v1.use('/projects', projectsRouter);
v1.use('/queues', queuesRouter);
v1.use('/jobs', jobsRouter);
v1.use('/workers', workersRouter);
v1.use('/dlq', dlqRouter);
v1.use('/workflows', workflowsRouter);
v1.use('/metrics', metricsRouter);

app.use('/api/v1', v1);

// ─── Error Handling ───────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export { app };
