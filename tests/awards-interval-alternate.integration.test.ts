import path from 'node:path';
import Database from 'better-sqlite3';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../src/app';
import { loadCsv } from '../src/csv-loader';
import { createMoviesSchema } from '../src/schema';
import { getAwardsIntervals } from '../src/services/awards';
import type { Interval, IntervalsResult } from '../src/intervals';

const FIXTURE_PATH = path.resolve(
  __dirname,
  'fixtures',
  'alternate-movielist.csv',
);

const EXPECTED_INTERVALS: IntervalsResult = {
  min: [
    {
      producer: 'Alice',
      interval: 1,
      previousWin: 1990,
      followingWin: 1991,
    },
    {
      producer: 'Bob',
      interval: 1,
      previousWin: 1995,
      followingWin: 1996,
    },
  ],
  max: [
    {
      producer: 'Carol',
      interval: 30,
      previousWin: 1980,
      followingWin: 2010,
    },
    {
      producer: 'Dave',
      interval: 30,
      previousWin: 1985,
      followingWin: 2015,
    },
  ],
};

function sortIntervalsByProducer(intervals: Interval[]): Interval[] {
  return [...intervals].sort((a, b) => a.producer.localeCompare(b.producer));
}

function normalizeIntervalsResult(result: IntervalsResult): IntervalsResult {
  return {
    min: sortIntervalsByProducer(result.min),
    max: sortIntervalsByProducer(result.max),
  };
}

describe('GET /producers/awards-interval with alternate CSV', () => {
  let db: Database.Database;
  let app: Express;
  let loadResult: Awaited<ReturnType<typeof loadCsv>>;

  beforeAll(async () => {
    db = new Database(':memory:');
    createMoviesSchema(db);
    loadResult = await loadCsv(db, FIXTURE_PATH);
    app = createApp(db);
  });

  afterAll(() => {
    db.close();
  });

  it('loads the alternate CSV with expected counts', () => {
    expect(loadResult.inserted).toBe(13);
    expect(loadResult.skipped).toBe(0);
    expect(loadResult.warnings).toEqual([]);

    const total = db.prepare('SELECT COUNT(*) AS count FROM movies').get() as {
      count: number;
    };
    const winners = db
      .prepare('SELECT COUNT(*) AS count FROM movies WHERE winner = 1')
      .get() as { count: number };

    expect(total.count).toBe(13);
    expect(winners.count).toBe(11);
  });

  it('calculates expected min/max intervals for the alternate dataset', () => {
    const actual = normalizeIntervalsResult(getAwardsIntervals(db));
    const expected = normalizeIntervalsResult(EXPECTED_INTERVALS);

    expect(actual).toEqual(expected);
  });

  it('returns the same intervals via the HTTP endpoint', async () => {
    const response = await request(app).get('/producers/awards-interval');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);

    const actual = normalizeIntervalsResult(response.body as IntervalsResult);
    const expected = normalizeIntervalsResult(EXPECTED_INTERVALS);

    expect(actual).toEqual(expected);
  });
});
