import Database from 'better-sqlite3';
import { createMoviesSchema } from '../src/schema';
import { getAwardsIntervals } from '../src/services/awards';
import type { Interval, IntervalsResult } from '../src/intervals';

function insertWinner(
  database: Database.Database,
  year: number,
  producers: string,
  title = 'Test Movie',
): void {
  database
    .prepare(
      `INSERT INTO movies (year, title, studios, producers, winner)
       VALUES (?, ?, '', ?, 1)`,
    )
    .run(year, title, producers);
}

function sortIntervalsByProducer(intervals: Interval[]): Interval[] {
  return [...intervals].sort((a, b) => a.producer.localeCompare(b.producer));
}

function normalizeIntervalsResult(result: IntervalsResult): IntervalsResult {
  return {
    min: sortIntervalsByProducer(result.min),
    max: sortIntervalsByProducer(result.max),
  };
}

describe('getAwardsIntervals domain edge cases', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = new Database(':memory:');
    createMoviesSchema(db);
  });

  afterEach(() => {
    db.close();
  });

  it('returns empty arrays for empty dataset', () => {
    expect(getAwardsIntervals(db)).toEqual({ min: [], max: [] });
  });

  it('ignores producers with only a single win', () => {
    insertWinner(db, 1980, 'Allan Carr');
    insertWinner(db, 1981, 'Frank Yablans');

    expect(getAwardsIntervals(db)).toEqual({ min: [], max: [] });
  });

  it('returns empty arrays when the only wins are in the same year', () => {
    insertWinner(db, 2005, 'Producer X', 'Same Year A');
    insertWinner(db, 2005, 'Producer X', 'Same Year B');

    expect(getAwardsIntervals(db)).toEqual({ min: [], max: [] });
  });

  it('deduplicates multiple wins in the same year for the same producer', () => {
    insertWinner(db, 2005, 'Producer X', 'Same Year A');
    insertWinner(db, 2005, 'Producer X', 'Same Year B');
    insertWinner(db, 2010, 'Producer X', 'Later Year');

    expect(getAwardsIntervals(db)).toEqual({
      min: [
        {
          producer: 'Producer X',
          interval: 5,
          previousWin: 2005,
          followingWin: 2010,
        },
      ],
      max: [
        {
          producer: 'Producer X',
          interval: 5,
          previousWin: 2005,
          followingWin: 2010,
        },
      ],
    });
  });

  it('includes all tied producers for both min and max intervals', () => {
    insertWinner(db, 2000, 'Producer A and Producer B');
    insertWinner(db, 2001, 'Producer A');
    insertWinner(db, 2001, 'Producer B');
    insertWinner(db, 2010, 'Producer C, Producer D');
    insertWinner(db, 2020, 'Producer C and Producer D');

    const actual = normalizeIntervalsResult(getAwardsIntervals(db));

    expect(actual).toEqual({
      min: [
        {
          producer: 'Producer A',
          interval: 1,
          previousWin: 2000,
          followingWin: 2001,
        },
        {
          producer: 'Producer B',
          interval: 1,
          previousWin: 2000,
          followingWin: 2001,
        },
      ],
      max: [
        {
          producer: 'Producer C',
          interval: 10,
          previousWin: 2010,
          followingWin: 2020,
        },
        {
          producer: 'Producer D',
          interval: 10,
          previousWin: 2010,
          followingWin: 2020,
        },
      ],
    });
  });

  it('splits glued "and" when prefix has at least 3 letters', () => {
    insertWinner(db, 2000, 'Brian Robbinsand Sharla Sumpter Bridgett');
    insertWinner(db, 2001, 'Brian Robbins');
    insertWinner(db, 2010, 'Sharla Sumpter Bridgett');

    expect(getAwardsIntervals(db)).toEqual({
      min: [
        {
          producer: 'Brian Robbins',
          interval: 1,
          previousWin: 2000,
          followingWin: 2001,
        },
      ],
      max: [
        {
          producer: 'Sharla Sumpter Bridgett',
          interval: 10,
          previousWin: 2000,
          followingWin: 2010,
        },
      ],
    });
  });

  it('preserves "and" inside names and handles irregular spacing around "and"', () => {
    insertWinner(
      db,
      2000,
      'Paul W. S. Anderson   and    Alexander Salkind',
    );
    insertWinner(db, 2001, 'Paul W. S. Anderson');
    insertWinner(db, 2010, 'Alexander Salkind');

    expect(getAwardsIntervals(db)).toEqual({
      min: [
        {
          producer: 'Paul W. S. Anderson',
          interval: 1,
          previousWin: 2000,
          followingWin: 2001,
        },
      ],
      max: [
        {
          producer: 'Alexander Salkind',
          interval: 10,
          previousWin: 2000,
          followingWin: 2010,
        },
      ],
    });
  });

  it.each([
    ['Allan Carr,and Bob Yari', 'Allan Carr', 'Bob Yari'],
    ['Allan Carr, and Bob Yari', 'Allan Carr', 'Bob Yari'],
  ])(
    'splits producers with comma combined with "and" (%s)',
    (combined, name, other) => {
      insertWinner(db, 2000, combined);
      insertWinner(db, 2001, name);
      insertWinner(db, 2010, other);

      expect(getAwardsIntervals(db)).toEqual({
        min: [
          {
            producer: name,
            interval: 1,
            previousWin: 2000,
            followingWin: 2001,
          },
        ],
        max: [
          {
            producer: other,
            interval: 10,
            previousWin: 2000,
            followingWin: 2010,
          },
        ],
      });
    },
  );

  it('deduplicates producers ignoring case across wins', () => {
    insertWinner(db, 2000, 'Joel Silver');
    insertWinner(db, 2005, 'joel silver');

    expect(getAwardsIntervals(db)).toEqual({
      min: [
        {
          producer: 'Joel Silver',
          interval: 5,
          previousWin: 2000,
          followingWin: 2005,
        },
      ],
      max: [
        {
          producer: 'Joel Silver',
          interval: 5,
          previousWin: 2000,
          followingWin: 2005,
        },
      ],
    });
  });

  it.each([
    ['Brand X', 'Y'],
    ['Rand Paul', 'Someone'],
    ['Sand Hill', 'Road'],
  ])(
    'does not split short names ending in "and" (%s / %s)',
    (name, other) => {
      insertWinner(db, 2000, `${name} and ${other}`);
      insertWinner(db, 2001, name);
      insertWinner(db, 2010, other);

      expect(getAwardsIntervals(db)).toEqual({
        min: [
          {
            producer: name,
            interval: 1,
            previousWin: 2000,
            followingWin: 2001,
          },
        ],
        max: [
          {
            producer: other,
            interval: 10,
            previousWin: 2000,
            followingWin: 2010,
          },
        ],
      });
    },
  );

  it('ignores empty or whitespace-only producers', () => {
    insertWinner(db, 2000, '');
    insertWinner(db, 2001, '   ');

    expect(getAwardsIntervals(db)).toEqual({ min: [], max: [] });
  });
});
