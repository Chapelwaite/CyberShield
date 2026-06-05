import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';
import { swaggerSpec } from './docs/swagger.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import formsRoutes from './routes/forms.routes.js';
import submissionsRoutes from './routes/submissions.routes.js';
import listsRoutes from './routes/lists.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

const app = express();

// Behind a single proxy (Docker / typical hosting) — needed for correct req.ip / rate limiting.
app.set('trust proxy', 1);

// ---- Security & parsing middleware ----
app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
if (!env.isProduction) {
  app.use(morgan('dev'));
}

// ---- Health check ----
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'cybershield', timestamp: new Date().toISOString() });
});

// ---- API docs ----
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec));

// ---- Routes ----
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/forms', formsRoutes);
app.use('/api', submissionsRoutes); // /api/protect/submit, /api/logs*
app.use('/api', listsRoutes); // /api/blocklist*, /api/allowlist*
app.use('/api/dashboard', dashboardRoutes);

// ---- Errors ----
app.use(notFound);
app.use(errorHandler);

export default app;
