import { Router } from 'express';
import { body } from 'express-validator';
import {
  getBlocklist,
  addBlockItem,
  deleteBlockItem,
  getAllowlist,
  addAllowItem,
  deleteAllowItem,
} from '../controllers/lists.controller.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { dashboardLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.use(authMiddleware, dashboardLimiter);

// ---- Blocklist ----
router.get('/blocklist', getBlocklist);
router.post(
  '/blocklist',
  [
    body('type').isIn(['IP', 'EMAIL', 'PHONE', 'WORD']).withMessage('Invalid block type'),
    body('value').trim().notEmpty().withMessage('Value cannot be empty'),
  ],
  validateRequest,
  addBlockItem
);
router.delete('/blocklist/:id', deleteBlockItem);

// ---- Allowlist ----
router.get('/allowlist', getAllowlist);
router.post(
  '/allowlist',
  [
    body('type').isIn(['IP', 'EMAIL', 'PHONE']).withMessage('Invalid allow type'),
    body('value').trim().notEmpty().withMessage('Value cannot be empty'),
  ],
  validateRequest,
  addAllowItem
);
router.delete('/allowlist/:id', deleteAllowItem);

export default router;
