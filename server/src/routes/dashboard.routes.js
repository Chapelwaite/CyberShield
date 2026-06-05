import { Router } from 'express';
import { stats, charts } from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { dashboardLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.use(authMiddleware, dashboardLimiter);

router.get('/stats', stats);
router.get('/charts', charts);

export default router;
