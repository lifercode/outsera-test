import type Database from 'better-sqlite3';
import { db } from '../db';
import {
  calculateIntervals,
  type IntervalsResult,
  type WinnerRecord,
} from '../intervals';

export function getAwardsIntervals(
  database: Database.Database = db,
): IntervalsResult {
  const winners = database
    .prepare('SELECT year, producers FROM movies WHERE winner = 1')
    .all() as WinnerRecord[];

  return calculateIntervals(winners);
}
