import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '../config/env.js';

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'CyberShield API',
      version: '1.0.0',
      description:
        'Smart spam and abuse protection for modern web forms. ' +
        'Most endpoints require a Bearer JWT; the public /protect/submit endpoint uses an x-api-key header.',
    },
    servers: [{ url: `http://localhost:${env.port}/api`, description: 'Local server' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        apiKeyAuth: { type: 'apiKey', in: 'header', name: 'x-api-key' },
      },
    },
    tags: [
      { name: 'Auth', description: 'Registration, login, current user' },
      { name: 'Forms', description: 'Manage protected forms & API keys' },
      { name: 'Protection', description: 'Public submission protection endpoint' },
      { name: 'Logs', description: 'Submission logs & CSV export' },
      { name: 'Lists', description: 'Block & allow lists' },
      { name: 'Dashboard', description: 'Stats & analytics' },
    ],
  },
  // Parse JSDoc @openapi blocks from the route files.
  apis: ['./src/routes/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
