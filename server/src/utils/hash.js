import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/** Hash a plaintext password with bcrypt. */
export async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/** Compare a plaintext password against a bcrypt hash. */
export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

export default { hashPassword, comparePassword };
