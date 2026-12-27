import { describe, expect, it } from 'vitest';
import { qualityIntervals } from './qualityIntervals';
import { qualityIntervalsA } from './qualityIntervalsA';
import { qualityIntervalsAddSus } from './qualityIntervalsAddSus';
import { qualityIntervalsAltered } from './qualityIntervalsAltered';
import { qualityIntervalsB } from './qualityIntervalsB';
import { qualityIntervalsJazzAliases } from './qualityIntervalsJazzAliases';

const dictionaries = [
  qualityIntervalsA,
  qualityIntervalsB,
  qualityIntervalsAddSus,
  qualityIntervalsAltered,
  qualityIntervalsJazzAliases,
];

describe('quality dictionary integrity', () => {
  it('has unique keys across source dictionaries', () => {
    const keys = dictionaries.flatMap(dictionary => Object.keys(dictionary));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('maps every key to non-empty finite intervals', () => {
    for (const dictionary of dictionaries)
      for (const [key, intervals] of Object.entries(dictionary)) {
        expect(intervals.length, key).toBeGreaterThan(0);
        for (const interval of intervals) expect(Number.isFinite(interval), key).toBe(true);
      }
  });

  it('merges every source key into qualityIntervals', () => {
    const sourceKeys = new Set(dictionaries.flatMap(dictionary => Object.keys(dictionary)));
    expect(new Set(Object.keys(qualityIntervals))).toEqual(sourceKeys);
  });
});
