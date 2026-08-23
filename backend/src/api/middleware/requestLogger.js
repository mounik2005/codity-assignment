import { randomUUID } from 'crypto';
import pinoHttp from 'pino-http';
import { logger } from '../../lib/logger.js';

/**
 * HTTP request logger using pino-http.
 * Attaches a unique requestId to every request and response.
 * Skips logging for health check endpoints to reduce noise.
 */
export const requestLogger = pinoHttp({
  logger,
  genReqId: (req) => req.headers['x-request-id'] || randomUUID(),
  // Don't log health checks
  autoLogging: {
    ignore: (req) => req.url === '/health' || req.url === '/api/v1/health',
  },
  customLogLevel: (_req, res) => {
    if (res.statusCode >= 500) {
      return 'error';
    }
    if (res.statusCode >= 400) {
      return 'warn';
    }
    return 'info';
  },
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      requestId: req.id,
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
});
