import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import './config/env.js';
import { pool } from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import oauthRoutes from './routes/oauth.routes.js';
import magiclinkRoutes from './routes/magiclink.routes.js';
import leadsRoutes from './routes/leads.routes.js';
import contactsRoutes from './routes/contacts.routes.js';
import dealsRoutes from './routes/deals.routes.js';
import taskRoutes from './routes/tasks.routes.js';

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/', healthRoutes);
app.use('/auth', authRoutes);
app.use('/auth', oauthRoutes);
app.use('/auth', magiclinkRoutes);
app.use('/leads', leadsRoutes);
app.use('/contacts', contactsRoutes);
app.use('/tasks', taskRoutes);
app.use('/deals', dealsRoutes);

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
