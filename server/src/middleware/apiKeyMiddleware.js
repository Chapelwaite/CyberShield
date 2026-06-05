import prisma from '../config/prisma.js';
import { ApiError } from './errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Authenticates a public submission using the form's API key.
 *
 *   x-api-key: cs_live_xxxxxxxx...
 *
 * On success attaches the resolved form (incl. userId) to req.form.
 */
export const apiKeyMiddleware = asyncHandler(async (req, _res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey || typeof apiKey !== 'string') {
    throw new ApiError(401, 'Missing API key. Provide it in the x-api-key header.');
  }

  const form = await prisma.protectedForm.findUnique({
    where: { apiKey },
  });

  if (!form) {
    throw new ApiError(401, 'Invalid API key');
  }

  if (!form.isActive) {
    throw new ApiError(403, 'This form is inactive');
  }

  req.form = form;
  next();
});

export default apiKeyMiddleware;
