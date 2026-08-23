import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/api/app.js';

/**
 * Smoke tests — verify the server boots and basic routes respond correctly.
 * These don't require a database connection.
 */
describe('Server smoke tests', () => {
  it('GET /health returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok' });
    expect(res.body.timestamp).toBeDefined();
  });

  it('Unknown routes return 404 with structured error', async () => {
    const res = await request(app).get('/api/v1/this-does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatchObject({
      code: 'NOT_FOUND',
    });
  });

  it('Returns JSON content-type on error responses', async () => {
    const res = await request(app).get('/api/v1/this-does-not-exist');
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});
