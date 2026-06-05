import { validationResult } from 'express-validator';

/**
 * Runs after a chain of express-validator rules.
 * If any validation failed, responds with the consistent error shape:
 *   { "message": "Validation failed", "errors": [{ field, message }] }
 */
export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((e) => ({
    field: e.path,
    message: e.msg,
  }));

  return res.status(422).json({
    message: 'Validation failed',
    errors,
  });
}

export default validateRequest;
