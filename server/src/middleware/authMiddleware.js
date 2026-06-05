import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import prisma from '../config/prisma.js';
import { ApiError } from './errorHandler.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Verifies the JWT from the Authorization header and attaches the user
 * (without the password hash) to req.user.
 *
 *   Authorization: Bearer <token>
 */
export const authMiddleware = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    throw new ApiError(401, 'Authentication required');
  }

  const payload = jwt.verify(token, env.jwtSecret); // throws -> handled by errorHandler

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, fullName: true, email: true, createdAt: true },
  });

  if (!user) {
    throw new ApiError(401, 'User no longer exists');
  }

  req.user = user;
  next();
});

export default authMiddleware;
