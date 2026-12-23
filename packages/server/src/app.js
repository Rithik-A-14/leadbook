import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import { config } from './config/env.js';
import { pool } from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import { requestId } from './middleware/requestId.js';
import { idempotency } from './middleware/idempotency.js';
import { rateLimit } from './middleware/rateLimit.js';
import healthRoutes from './modules/health/health.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import oauthRoutes from './modules/oauth/oauth.routes.js';
import magiclinkRoutes from './modules/magiclink/magiclink.routes.js';
import aiRoutes from './modules/ai/ai.routes.js';
import emailGeneratorRoutes from './modules/ai/email-generator.routes.js';
import salesInsightsRoutes from './modules/ai/sales-insights.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import leadsRoutes from './modules/leads/leads.routes.js';
import contactsRoutes from './modules/contacts/contacts.routes.js';
import notesRoutes from './modules/notes/notes.routes.js';
import tasksRoutes from './modules/tasks/tasks.routes.js';
import dealsRoutes from './modules/deals/deals.routes.js';

dotenv.config();

const app = express();

app.set('trust proxy', Number(process.env.TRUST_PROXY || 1));

const allowedOrigins = config.frontendUrl
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use(requestId);
app.use(idempotency());

const disableAccountCreation = (_req, res, next) => {
  if (process.env.NODE_ENV === 'test' || process.env.ALLOW_SIGNUP === 'true') {
    return next();
  }
  return res.status(403).json({ error: 'Account creation is disabled' });
};

app.use('/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, max: 10, prefix: '/auth/login' }));
app.use('/auth/register', disableAccountCreation, rateLimit({ windowMs: 60 * 60 * 1000, max: 5, prefix: '/auth/register' }));
app.use('/auth/oauth', disableAccountCreation);
app.use('/auth/magic-link', disableAccountCreation, rateLimit({ windowMs: 15 * 60 * 1000, max: 5, prefix: '/auth/magic-link' }));
app.use('/auth/change-password', rateLimit({ windowMs: 15 * 60 * 1000, max: 5, prefix: '/auth/change-password' }));
app.use('/ai', rateLimit({ windowMs: 60 * 1000, max: 30, prefix: '/ai' }));

app.use('/', healthRoutes);
app.use('/auth', authRoutes);
app.use('/auth', oauthRoutes);
app.use('/auth', magiclinkRoutes);
app.use('/leads', leadsRoutes);
app.use('/contacts', contactsRoutes);
app.use('/notes', notesRoutes);
app.use('/tasks', tasksRoutes);
app.use('/deals', dealsRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/ai', aiRoutes);
app.use('/ai', emailGeneratorRoutes);
app.use('/ai', salesInsightsRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Central error middleware
app.use(errorHandler);

const PORT = process.env.PORT || 4000;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  pool.on('connect', () => {
    console.log('pg pool ready');
  });
}

export { app, pool };
export default app;
