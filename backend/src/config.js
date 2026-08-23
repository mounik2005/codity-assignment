import 'dotenv/config';

export const config = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',

  // Database
  databaseUrl: process.env.DATABASE_URL,

  // Auth
  jwtSecret: process.env.JWT_SECRET || 'fallback_dev_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Worker
  workerPollIntervalMs: parseInt(process.env.WORKER_POLL_INTERVAL_MS || '500', 10),
  workerHeartbeatIntervalMs: parseInt(process.env.WORKER_HEARTBEAT_INTERVAL_MS || '5000', 10),
  workerStaleThresholdMs: parseInt(process.env.WORKER_STALE_THRESHOLD_MS || '15000', 10),

  // Scheduler
  schedulerTickIntervalMs: parseInt(process.env.SCHEDULER_TICK_INTERVAL_MS || '10000', 10),

  // Rate limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),

  // CORS
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
};

// Validate critical config at startup
const required = ['DATABASE_URL', 'JWT_SECRET'];
for (const key of required) {
  if (!process.env[key] && config.isProduction) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}
