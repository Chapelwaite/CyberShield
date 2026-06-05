import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/prisma.js';

const server = app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`\n🛡️  CyberShield API running on http://localhost:${env.port}`);
  // eslint-disable-next-line no-console
  console.log(`📚 API docs:     http://localhost:${env.port}/api/docs`);
  // eslint-disable-next-line no-console
  console.log(`❤️  Health check: http://localhost:${env.port}/api/health\n`);
});

// Graceful shutdown
const shutdown = async (signal) => {
  // eslint-disable-next-line no-console
  console.log(`\n${signal} received, shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
