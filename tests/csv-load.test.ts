import Database from 'better-sqlite3';
import { loadCsv } from '../src/csv-loader';

describe('loadCsv', () => {
  let db: Database.Database;

  beforeAll(() => {
    db = new Database(':memory:');
    db.exec(`
      CREATE TABLE movies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        year INTEGER NOT NULL,
        title TEXT NOT NULL,
        studios TEXT,
        producers TEXT,
        winner INTEGER DEFAULT 0
      )
    `);
  });

  afterAll(() => {
    db.close();
  });

  it('loads the real CSV with expected counts and no skipped rows', async () => {
    const result = await loadCsv(db);

    expect(result.inserted).toBe(206);
    expect(result.skipped).toBe(0);
    expect(result.warnings).toHaveLength(0);

    const total = db.prepare('SELECT COUNT(*) AS count FROM movies').get() as {
      count: number;
    };
    const winners = db
      .prepare('SELECT COUNT(*) AS count FROM movies WHERE winner = 1')
      .get() as { count: number };

    expect(total.count).toBe(206);
    expect(winners.count).toBe(42);
  });

  it('reloads the CSV idempotently without duplicating rows', async () => {
    await loadCsv(db);
    const result = await loadCsv(db);

    expect(result.inserted).toBe(206);

    const total = db.prepare('SELECT COUNT(*) AS count FROM movies').get() as {
      count: number;
    };
    const winners = db
      .prepare('SELECT COUNT(*) AS count FROM movies WHERE winner = 1')
      .get() as { count: number };

    expect(total.count).toBe(206);
    expect(winners.count).toBe(42);
  });
});
