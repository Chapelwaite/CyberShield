import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import prisma from '../config/prisma.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { ApiError } from '../middleware/errorHandler.js';

/** Sign a JWT for a user. The subject claim carries the user id. */
export function generateToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

/** Register a new user. Throws 409 if the email is already taken. */
export async function registerUser({ fullName, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await hashPassword(password);
  await prisma.user.create({
    data: { fullName: fullName.trim(), email: normalizedEmail, passwordHash },
  });

  return { message: 'User registered successfully' };
}

/** Authenticate a user and return a token + safe user object. */
export async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  // Generic message to avoid leaking which part was wrong.
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user);
  return {
    token,
    user: { id: user.id, fullName: user.fullName, email: user.email },
  };
}

export default { generateToken, registerUser, loginUser };
