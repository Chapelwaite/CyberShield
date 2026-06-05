import { asyncHandler } from '../utils/asyncHandler.js';
import { registerUser, loginUser } from '../services/auth.service.js';

/** POST /api/auth/register */
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body;
  const result = await registerUser({ fullName, email, password });
  res.status(201).json(result);
});

/** POST /api/auth/login */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await loginUser({ email, password });
  res.json(result);
});

/** GET /api/auth/me (protected) */
export const me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

export default { register, login, me };
