import express from 'express';
import cors from 'cors';
import { producersRouter } from './routes/producers';

export const app = express();

app.use(cors());
app.use(express.json());
app.use(producersRouter);
