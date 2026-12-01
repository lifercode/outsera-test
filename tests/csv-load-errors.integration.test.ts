import path from 'node:path';
import Database from 'better-sqlite3';
import { loadCsv } from '../src/csv-loader';
import { createMoviesSchema } from '../src/schema';

const INVALID_LINES_FIXTURE_PATH = path.resolve(
  __dirname,
  'fixtures',
  'invalid-lines-movielist.csv',
);

const MISSING_PATH = path.resolve(__dirname, 'fixtures', 'does-not-exist.csv');

describe('loadCsv error paths', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(':memory:');
    createMoviesSchema(db);
  });

  afterEach(() => {
    db.close();
  });

  it('rejects with a clear message when the CSV file does not exist', async () => {
    db.prepare(
      `INSERT INTO movies (year, title, studios, producers, winner)
       VALUES (@year, @title, @studios, @producers, @winner)`,
    ).run({
      year: 1999,
      title: 'Existing Movie',
      studios: '',
      producers: '',
      winner: 0,
    });

    await expect(loadCsv(db, MISSING_PATH)).rejects.toThrow(
      `Failed to load CSV from "${MISSING_PATH}": ENOENT`,
    );

    const total = db.prepare('SELECT COUNT(*) AS count FROM movies').get() as {
      count: number;
    };
    expect(total.count).toBe(1);

    const row = db
      .prepare('SELECT year, title FROM movies')
      .get() as { year: number; title: string };
    expect(row).toEqual({ year: 1999, title: 'Existing Movie' });
  });

  it('skips invalid rows and continues loading valid ones', async () => {
    const result = await loadCsv(db, INVALID_LINES_FIXTURE_PATH);

    expect(result.inserted).toBe(1);
    expect(result.skipped).toBe(2);
    expect(result.warnings).toEqual([
      'Line 2: invalid or missing year "abc"',
      'Line 3: missing title',
    ]);

    const total = db.prepare('SELECT COUNT(*) AS count FROM movies').get() as {
      count: number;
    };
    expect(total.count).toBe(1);
  });
});
