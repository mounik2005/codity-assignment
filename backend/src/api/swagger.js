import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Codity — Distributed Job Scheduler API',
      version: '1.0.0',
      description:
        'REST API for managing organizations, projects, queues, jobs, workers, and schedules in a distributed job scheduling platform.',
      contact: {
        name: 'Codity Engineering',
      },
    },
    servers: [
      {
        url: '/api/v1',
        description: 'v1 API',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  // Scan all route files for JSDoc @swagger comments
  apis: ['./src/api/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
