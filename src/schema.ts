import type Database from 'better-sqlite3';

export function createMoviesSchema(database: Database.Database): void {
  database.exec(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      title TEXT NOT NULL,
      studios TEXT,
      producers TEXT,
      winner INTEGER DEFAULT 0
    )
  `);
}
