import { Router } from 'express';
import { body } from 'express-validator';
import { updateProfile, changePassword } from '../controllers/user.controller.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { dashboardLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.use(authMiddleware, dashboardLimiter);

/** PUT /api/user/profile */
router.put(
  '/profile',
  [body('fullName').trim().isLength({ min: 2 }).withMessage('Full name must be at least 2 characters')],
  validateRequest,
  updateProfile
);

/** PUT /api/user/password */
router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
  ],
  validateRequest,
  changePassword
);

export default router;
