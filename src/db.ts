import Database from 'better-sqlite3';

export const db: Database.Database = new Database(':memory:');

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      year INTEGER NOT NULL,
      title TEXT NOT NULL,
      studios TEXT,
      producers TEXT,
      winner INTEGER DEFAULT 0
    )
  `);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  throw new Error(`Failed to initialize SQLite movies schema: ${message}`);
}

export function closeDb(): void {
  if (db.open) {
    db.close();
  }
}
