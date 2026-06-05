import { Router } from 'express';
import { body } from 'express-validator';
import {
  listForms,
  createForm,
  getForm,
  updateForm,
  deleteForm,
  regenerateKey,
} from '../controllers/forms.controller.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { dashboardLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.use(authMiddleware, dashboardLimiter);

const createRules = [
  body('name').trim().isLength({ min: 2 }).withMessage('Form name must be at least 2 characters'),
  body('websiteUrl')
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('A valid website URL (including http/https) is required'),
];

const updateRules = [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Form name must be at least 2 characters'),
  body('websiteUrl')
    .optional()
    .trim()
    .isURL({ require_protocol: true })
    .withMessage('A valid website URL (including http/https) is required'),
];

router.get('/', listForms);
router.post('/', createRules, validateRequest, createForm);
router.get('/:id', getForm);
router.put('/:id', updateRules, validateRequest, updateForm);
router.delete('/:id', deleteForm);
router.post('/:id/regenerate-key', regenerateKey);

export default router;
