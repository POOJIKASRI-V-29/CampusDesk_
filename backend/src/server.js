
import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import pool from './db.js';
import auth from './routes/auth.js';
import groups from './routes/groups.js';
import assignments from './routes/assignments.js';
import dashboard from './routes/dashboard.js';
import courses from './routes/courses.js';

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(',')
    : ['http://localhost:5173']
}));

app.use(express.json({ limit: '1mb' }));

app.use(
  '/api/auth',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 40 }),
  auth
);

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');

    res.json({
      status: 'ok',
      service: 'Joineazy API',
      database: 'connected'
    });
  } catch (err) {
    console.error('DB health check failed:', err);

    res.status(503).json({
      status: 'error',
      database: 'disconnected'
    });
  }
});

app.use('/api/courses', courses);
app.use('/api/groups', groups);
app.use('/api/assignments', assignments);
app.use('/api/dashboard', dashboard);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Invalid input',
      details: err.issues
    });
  }

  if (err.code === '23505') {
    return res.status(409).json({
      error: 'This record already exists'
    });
  }

  res.status(500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message
  });
});

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`Joineazy API running on ${port}`);
});
