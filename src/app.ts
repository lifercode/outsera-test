import express, { type Express } from 'express';
import cors from 'cors';
import type Database from 'better-sqlite3';
import { db } from './db';
import { healthRouter } from './routes/health';
import { createProducersRouter } from './routes/producers';

export function createApp(database: Database.Database = db): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use(healthRouter);
  app.use(createProducersRouter(database));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}

export const app = createApp();
