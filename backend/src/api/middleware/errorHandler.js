import { ApiError } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';
import { config } from '../../config.js';

/**
 * Global error handling middleware for Express.
 * Converts any thrown error into a consistent JSON response shape:
 *
 *   { error: { code, message, details?, requestId } }
 *
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
export function errorHandler(err, req, res, _next) {
  const requestId = req.headers['x-request-id'] || req.id;

  if (err instanceof ApiError) {
    // Known, intentional API errors — log at info/warn level
    logger.warn(
      { err, requestId, statusCode: err.statusCode },
      `API error: ${err.message}`
    );
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
        requestId,
      },
    });
  }

  // Unknown errors — log at error level with full stack
  logger.error({ err, requestId }, 'Unhandled server error');

  const message = config.isProduction ? 'Internal server error' : err.message;
  const stack = config.isProduction ? undefined : err.stack;

  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message,
      ...(stack ? { stack } : {}),
      requestId,
    },
  });
}

/**
 * 404 handler — must be registered after all routes.
 */
export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
}
