import prisma from '../config/prisma.js';
import { generateApiKey } from '../utils/generateApiKey.js';

/**
 * Generate an API key guaranteed to be unique in the database.
 * Collisions are astronomically unlikely, but we verify anyway.
 */
export async function generateUniqueApiKey() {
  // A handful of attempts is more than enough.
  for (let i = 0; i < 5; i++) {
    const key = generateApiKey();
    const existing = await prisma.protectedForm.findUnique({ where: { apiKey: key } });
    if (!existing) return key;
  }
  // Extremely unlikely fallback.
  return `${generateApiKey()}${Date.now().toString(36)}`;
}

export default { generateUniqueApiKey };
