import fs from 'node:fs';
import path from 'node:path';
import csvParser from 'csv-parser';
import type Database from 'better-sqlite3';

export interface LoadCsvResult {
  inserted: number;
  skipped: number;
  warnings: string[];
}

interface MovieRow {
  year: number;
  title: string;
  studios: string;
  producers: string;
  winner: number;
}

type RawCsvRow = Record<string, string | undefined>;

export async function loadCsv(
  db: Database.Database,
  csvPath?: string,
): Promise<LoadCsvResult> {
  const filePath =
    csvPath ??
    process.env.CSV_PATH ??
    path.resolve(__dirname, '..', 'data', 'movielist.csv');

  return new Promise<LoadCsvResult>((resolve, reject) => {
    const rows: MovieRow[] = [];
    const warnings: string[] = [];
    let skipped = 0;
    let lineNumber = 1; // Linha 1 corresponde ao cabeçalho

    const readStream = fs.createReadStream(filePath);
    const parser = csvParser({
      separator: ';',
      mapHeaders: ({ header }) => header.trim().toLowerCase(),
    });

    const handleError = (error: Error): void => {
      reject(
        new Error(`Failed to load CSV from "${filePath}": ${error.message}`),
      );
    };

    readStream.on('error', handleError);
    parser.on('error', handleError);

    readStream
      .pipe(parser)
      .on('data', (row: RawCsvRow) => {
        lineNumber += 1;

        const rawYear = (row.year ?? '').trim();
        const year = Number(rawYear);
        if (!rawYear || !Number.isInteger(year)) {
          skipped += 1;
          warnings.push(`Line ${lineNumber}: invalid or missing year "${rawYear}"`);
          return;
        }

        const title = (row.title ?? '').trim();
        if (!title) {
          skipped += 1;
          warnings.push(`Line ${lineNumber}: missing title`);
          return;
        }

        const studios = (row.studios ?? '').trim();
        const producers = (row.producers ?? '').trim();
        const winner = (row.winner ?? '').trim().toLowerCase() === 'yes' ? 1 : 0;

        rows.push({ year, title, studios, producers, winner });
      })
      .on('end', () => {
        try {
          const insertStmt = db.prepare(`
            INSERT INTO movies (year, title, studios, producers, winner)
            VALUES (@year, @title, @studios, @producers, @winner)
          `);

          const insertMany = db.transaction((items: MovieRow[]) => {
            db.exec('DELETE FROM movies');
            for (const item of items) {
              insertStmt.run(item);
            }
          });

          insertMany(rows);
          resolve({ inserted: rows.length, skipped, warnings });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          reject(
            new Error(`Failed to insert CSV rows into SQLite: ${message}`),
          );
        }
      });
  });
}
