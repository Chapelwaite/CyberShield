import { Router } from 'express';
import {
  protectSubmit,
  listLogs,
  getLog,
  exportCsv,
} from '../controllers/submissions.controller.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { apiKeyMiddleware } from '../middleware/apiKeyMiddleware.js';
import { submitLimiter, dashboardLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

/**
 * @openapi
 * /protect/submit:
 *   post:
 *     tags: [Protection]
 *     summary: Submit a form payload for spam analysis (public, API-key auth)
 *     parameters:
 *       - in: header
 *         name: x-api-key
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201: { description: Verdict (status, spamScore, reasons, submissionId) }
 */
router.post('/protect/submit', submitLimiter, apiKeyMiddleware, protectSubmit);

// Logs (protected). Note: /logs/export/csv MUST be declared before /logs/:id.
router.get('/logs', authMiddleware, dashboardLimiter, listLogs);
router.get('/logs/export/csv', authMiddleware, dashboardLimiter, exportCsv);
router.get('/logs/:id', authMiddleware, dashboardLimiter, getLog);

export default router;
