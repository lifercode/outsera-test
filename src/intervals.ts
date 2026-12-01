export interface WinnerRecord {
  year: number;
  producers: string;
}

export interface Interval {
  producer: string;
  interval: number;
  previousWin: number;
  followingWin: number;
}

export interface IntervalsResult {
  min: Interval[];
  max: Interval[];
}

export function parseProducers(producers: string): string[] {
  if (!producers || !producers.trim()) {
    return [];
  }

  // "and" colado (ex.: Robbinsand Sharla): exige ≥3 letras antes + maiúscula depois
  const withSpacedAnd = producers.replace(
    /([A-Za-z]{3,})[Aa][Nn][Dd](\s+)(?=[A-Z])/g,
    '$1 and$2',
  );

  // Separa por vírgula, ", and" ou " and " sem quebrar nomes que contenham "and"
  const parts = withSpacedAnd.split(/(?:\s*,\s*(?:and\s+)?|\s+and\s+)/i);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of parts) {
    const cleaned = part.replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      continue;
    }

    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }

  return result;
}

export function calculateIntervals(winners: WinnerRecord[]): IntervalsResult {
  if (winners.length === 0) {
    return { min: [], max: [] };
  }

  const winsByProducer = new Map<string, { name: string; years: number[] }>();

  for (const winner of winners) {
    const producers = parseProducers(winner.producers);
    for (const producer of producers) {
      const key = producer.toLowerCase();
      const entry = winsByProducer.get(key);
      if (entry) {
        entry.years.push(winner.year);
      } else {
        winsByProducer.set(key, { name: producer, years: [winner.year] });
      }
    }
  }

  const allIntervals: Interval[] = [];

  for (const { name, years } of winsByProducer.values()) {
    const uniqueYears = [...new Set(years)].sort((a, b) => a - b);
    if (uniqueYears.length < 2) {
      continue;
    }

    for (let i = 1; i < uniqueYears.length; i += 1) {
      const previousWin = uniqueYears[i - 1];
      const followingWin = uniqueYears[i];
      allIntervals.push({
        producer: name,
        interval: followingWin - previousWin,
        previousWin,
        followingWin,
      });
    }
  }

  if (allIntervals.length === 0) {
    return { min: [], max: [] };
  }

  let minInterval = Infinity;
  let maxInterval = -Infinity;

  for (const item of allIntervals) {
    if (item.interval < minInterval) {
      minInterval = item.interval;
    }
    if (item.interval > maxInterval) {
      maxInterval = item.interval;
    }
  }

  return {
    min: allIntervals.filter((item) => item.interval === minInterval),
    max: allIntervals.filter((item) => item.interval === maxInterval),
  };
}
