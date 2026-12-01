import Database from 'better-sqlite3';
import request from 'supertest';
import type { Express } from 'express';
import { createApp } from '../src/app';

describe('API error responses', () => {
  let db: Database.Database;
  let app: Express;

  beforeEach(() => {
    db = new Database(':memory:');
    app = createApp(db);
  });

  afterEach(() => {
    db.close();
  });

  it('returns 404 JSON for unknown routes', async () => {
    const response = await request(app).get('/unknown-route');

    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({ error: 'Not found' });
  });

  it('returns 500 JSON when awards-interval fails', async () => {
    const response = await request(app).get('/producers/awards-interval');

    expect(response.status).toBe(500);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({
      error: 'Internal server error while calculating awards intervals',
    });
  });
});
