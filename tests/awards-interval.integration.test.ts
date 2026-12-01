import request from 'supertest';
import { app } from '../src/app';
import { closeDb, db } from '../src/db';
import { loadCsv } from '../src/csv-loader';

describe('GET /producers/awards-interval', () => {
  beforeAll(async () => {
    db.exec('DELETE FROM movies');
    await loadCsv(db);
  });

  afterAll(() => {
    closeDb();
  });

  it('returns min and max intervals for the real dataset', async () => {
    const response = await request(app).get('/producers/awards-interval');

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body).toEqual({
      min: [
        {
          producer: 'Joel Silver',
          interval: 1,
          previousWin: 1990,
          followingWin: 1991,
        },
      ],
      max: [
        {
          producer: 'Matthew Vaughn',
          interval: 13,
          previousWin: 2002,
          followingWin: 2015,
        },
      ],
    });
  });
});
