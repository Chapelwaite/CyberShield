import { PrismaClient } from '@prisma/client';

/**
 * Single shared Prisma client instance.
 * Using a global in development prevents exhausting the connection pool
 * when the dev server hot-reloads.
 */
const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'production' ? ['error'] : ['warn', 'error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
