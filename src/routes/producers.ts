import { Router, type Request, type Response } from 'express';
import { getAwardsIntervals } from '../services/awards';

export const producersRouter = Router();

producersRouter.get(
  '/producers/awards-interval',
  (_req: Request, res: Response): void => {
    try {
      const result = getAwardsIntervals();
      res.status(200).json(result);
    } catch {
      res.status(500).json({
        error: 'Internal server error while calculating awards intervals',
      });
    }
  },
);
