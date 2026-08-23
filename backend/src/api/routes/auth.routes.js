import { Router } from 'express';

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User registration and login
 */
const router = Router();

// POST /api/v1/auth/register
// POST /api/v1/auth/login
// POST /api/v1/auth/refresh
// GET  /api/v1/auth/me

router.get('/ping', (_req, res) => res.json({ route: 'auth', status: 'placeholder' }));

export default router;
