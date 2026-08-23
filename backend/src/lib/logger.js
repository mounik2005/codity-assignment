import pino from 'pino';
import { config } from '../config.js';

export const logger = pino({
  level: config.logLevel,
  // In production, emit plain JSON. In dev, emit pretty human-readable logs.
  ...(config.isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss',
            ignore: 'pid,hostname',
          },
        },
      }),
});
