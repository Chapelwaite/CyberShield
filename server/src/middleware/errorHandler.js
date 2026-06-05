/**
 * Lightweight error type for throwing HTTP errors from controllers/services:
 *   throw new ApiError(404, 'Form not found');
 */
export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/** 404 handler for unmatched routes. */
export function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized error handler. Always responds with a consistent shape:
 *   { "message": "...", "errors": [] }
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  // Prisma: unique constraint violation
  if (err.code === 'P2002') {
    statusCode = 409;
    const target = err.meta?.target?.join(', ') || 'field';
    message = `A record with this ${target} already exists`;
  }

  // Prisma: record not found
  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }

  // Invalid JWT
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  if (statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error('[CyberShield] Server error:', err);
  }

  res.status(statusCode).json({ message, errors });
}

export default { ApiError, notFound, errorHandler };
