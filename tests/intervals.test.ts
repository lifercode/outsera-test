import path from 'node:path';
import Database from 'better-sqlite3';
import { loadCsv } from '../src/csv-loader';
import {
  calculateIntervals,
  parseProducers,
  type WinnerRecord,
} from '../src/intervals';

describe('parseProducers', () => {
  it('separates producers by comma and "and", trimming extra spaces', () => {
    expect(
      parseProducers('  Allan Carr ,  Bob  Yari, and  Matthew Vaughn  '),
    ).toEqual(['Allan Carr', 'Bob Yari', 'Matthew Vaughn']);
  });

  it('splits glued "and" when prefix has at least 3 letters', () => {
    expect(
      parseProducers('Brian Robbinsand Sharla Sumpter Bridgett'),
    ).toEqual(['Brian Robbins', 'Sharla Sumpter Bridgett']);
  });

  it('handles irregular spacing around "and"', () => {
    expect(parseProducers('Allan Carr   and    Bob Yari')).toEqual([
      'Allan Carr',
      'Bob Yari',
    ]);
  });

  it('handles commas combined with "and"', () => {
    expect(parseProducers('Allan Carr, Bob Yari, and Matthew Vaughn')).toEqual([
      'Allan Carr',
      'Bob Yari',
      'Matthew Vaughn',
    ]);
    expect(parseProducers('Allan Carr,and Bob Yari')).toEqual([
      'Allan Carr',
      'Bob Yari',
    ]);
  });

  it('does not split producer names containing "and"', () => {
    expect(parseProducers('Paul W. S. Anderson and Alexander Salkind')).toEqual([
      'Paul W. S. Anderson',
      'Alexander Salkind',
    ]);
  });

  it('does not split short names ending in "and" before a capital word', () => {
    expect(parseProducers('Brand X and Y')).toEqual(['Brand X', 'Y']);
    expect(parseProducers('Rand Paul and Someone')).toEqual([
      'Rand Paul',
      'Someone',
    ]);
    expect(parseProducers('Sand Hill and Road')).toEqual([
      'Sand Hill',
      'Road',
    ]);
  });

  it('removes duplicate producers ignoring case', () => {
    expect(
      parseProducers('Joel Silver, joel silver and JOEL SILVER'),
    ).toEqual(['Joel Silver']);
  });

  it('returns empty array for empty or whitespace strings', () => {
    expect(parseProducers('')).toEqual([]);
    expect(parseProducers('   ')).toEqual([]);
  });
});

describe('calculateIntervals', () => {
  it('returns empty arrays for empty dataset', () => {
    expect(calculateIntervals([])).toEqual({ min: [], max: [] });
  });

  it('ignores producers with only a single win', () => {
    const winners: WinnerRecord[] = [
      { year: 1980, producers: 'Allan Carr' },
      { year: 1981, producers: 'Frank Yablans' },
    ];

    expect(calculateIntervals(winners)).toEqual({ min: [], max: [] });
  });

  it('deduplicates multiple wins in the same year for the same producer', () => {
    const sameYearOnly: WinnerRecord[] = [
      { year: 2005, producers: 'Producer X' },
      { year: 2005, producers: 'Producer X' },
    ];
    expect(calculateIntervals(sameYearOnly)).toEqual({ min: [], max: [] });

    const withAnotherYear: WinnerRecord[] = [
      { year: 2005, producers: 'Producer X' },
      { year: 2005, producers: 'Producer X' },
      { year: 2010, producers: 'Producer X' },
    ];
    expect(calculateIntervals(withAnotherYear)).toEqual({
      min: [
        { producer: 'Producer X', interval: 5, previousWin: 2005, followingWin: 2010 },
      ],
      max: [
        { producer: 'Producer X', interval: 5, previousWin: 2005, followingWin: 2010 },
      ],
    });
  });

  it('includes all tied producers for both min and max intervals', () => {
    const winners: WinnerRecord[] = [
      { year: 2000, producers: 'Producer A and Producer B' },
      { year: 2001, producers: 'Producer A' },
      { year: 2001, producers: 'Producer B' },
      { year: 2010, producers: 'Producer C, Producer D' },
      { year: 2020, producers: 'Producer C and Producer D' },
    ];

    const result = calculateIntervals(winners);

    expect(result.min).toEqual([
      { producer: 'Producer A', interval: 1, previousWin: 2000, followingWin: 2001 },
      { producer: 'Producer B', interval: 1, previousWin: 2000, followingWin: 2001 },
    ]);

    expect(result.max).toEqual([
      { producer: 'Producer C', interval: 10, previousWin: 2010, followingWin: 2020 },
      { producer: 'Producer D', interval: 10, previousWin: 2010, followingWin: 2020 },
    ]);
  });

  it('calculates exact min and max intervals for the real dataset (42 winners)', async () => {
    const testDb = new Database(':memory:');
    testDb.exec(`
      CREATE TABLE movies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        year INTEGER NOT NULL,
        title TEXT NOT NULL,
        studios TEXT,
        producers TEXT,
        winner INTEGER DEFAULT 0
      )
    `);

    try {
      const csvPath = path.resolve(process.cwd(), 'data/movielist.csv');
      await loadCsv(testDb, csvPath);

      const winners = testDb
        .prepare('SELECT year, producers FROM movies WHERE winner = 1')
        .all() as WinnerRecord[];

      expect(winners).toHaveLength(42);

      const result = calculateIntervals(winners);

      expect(result).toEqual({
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
    } finally {
      testDb.close();
    }
  });
});
