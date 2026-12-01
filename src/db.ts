import Database from 'better-sqlite3';
import { createMoviesSchema } from './schema';

export const db: Database.Database = new Database(':memory:');

try {
  createMoviesSchema(db);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  throw new Error(`Failed to initialize SQLite movies schema: ${message}`);
}

export function closeDb(): void {
  if (db.open) {
    db.close();
  }
}
