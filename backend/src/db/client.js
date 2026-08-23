import { PrismaClient } from '../../prisma/generated/index.js';
import { config } from '../config.js';
import { logger } from '../lib/logger.js';

const globalForPrisma = globalThis;

// In development, reuse the same PrismaClient across hot reloads to avoid
// exhausting database connections. In production/test, create a fresh instance.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      config.logLevel === 'debug'
        ? [
            { emit: 'event', level: 'query' },
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ]
        : [
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ],
  });

if (!config.isProduction) {
  globalForPrisma.prisma = prisma;
}

// Forward Prisma's internal events to our Pino logger
prisma.$on('warn', (e) => logger.warn({ prisma: true }, e.message));
prisma.$on('error', (e) => logger.error({ prisma: true }, e.message));

if (config.logLevel === 'debug') {
  prisma.$on('query', (e) => {
    logger.debug({ query: e.query, params: e.params, duration: `${e.duration}ms` }, 'DB query');
  });
}
