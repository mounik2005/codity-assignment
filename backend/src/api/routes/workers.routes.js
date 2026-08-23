import { Router } from 'express'; const router = Router(); router.get('/ping', (_req, res) => res.json({ route: 'workers', status: 'placeholder' })); export default router;
