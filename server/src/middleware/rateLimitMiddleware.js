import rateLimit from 'express-rate-limit';

/** Shared handler so rate-limit responses match our error shape. */
const handler = (req, res) =>
  res.status(429).json({
    message: 'Too many requests, please try again later.',
    errors: [],
  });

const base = {
  standardHeaders: true,
  legacyHeaders: false,
  handler,
};

/** Login: max 5 attempts / 15 min / IP. */
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 5,
});

/** Public protect/submit: max 30 requests / minute / IP. */
export const submitLimiter = rateLimit({
  ...base,
  windowMs: 60 * 1000,
  limit: 30,
});

/** Dashboard API: max 200 requests / 15 min / user (falls back to IP). */
export const dashboardLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 200,
  keyGenerator: (req) => req.user?.id || req.ip,
});

export default { loginLimiter, submitLimiter, dashboardLimiter };
