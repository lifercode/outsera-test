import { Router, type Request, type Response } from 'express';
import type Database from 'better-sqlite3';
import { getAwardsIntervals } from '../services/awards';

export function createProducersRouter(database: Database.Database): Router {
  const producersRouter = Router();

  producersRouter.get(
    '/producers/awards-interval',
    (_req: Request, res: Response): void => {
      try {
        const result = getAwardsIntervals(database);
        res.status(200).json(result);
      } catch {
        res.status(500).json({
          error: 'Internal server error while calculating awards intervals',
        });
      }
    },
  );

  return producersRouter;
}
