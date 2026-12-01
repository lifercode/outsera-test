import express from 'express';
import cors from 'cors';
import { healthRouter } from './routes/health';
import { producersRouter } from './routes/producers';

export const app = express();

app.use(cors());
app.use(express.json());
app.use(healthRouter);
app.use(producersRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});
