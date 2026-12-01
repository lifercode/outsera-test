import { app } from './app';
import { db } from './db';
import { loadCsv } from './csv-loader';

const PORT = Number(process.env.PORT) || 3000;

async function start(): Promise<void> {
  try {
    await loadCsv(db);
    app.listen(PORT);
  } catch {
    process.exit(1);
  }
}

void start();
