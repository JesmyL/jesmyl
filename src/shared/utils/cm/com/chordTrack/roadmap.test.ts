import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { ChordTrack } from 'shared/api';
import { chordNameToTracks, decodeChordTrack, parseChordName } from './index';
import { chordTrackRoadmap } from './roadmap';

const pack = JSON.parse(readFileSync('src/back/apps/cm/+case/chordTracks.json', 'utf8')) as Record<
  string,
  (number | null)[]
>;
const toTrack = (values: (number | null)[]) => values.map(value => value ?? 0) as ChordTrack;

describe('chord track roadmap', () => {
  it('stores only groups 0 and 2 with normalized names', () => {
    expect(Object.keys(chordTrackRoadmap).map(Number).sort()).toEqual([0, 2]);
    for (const name of [...chordTrackRoadmap[0], ...chordTrackRoadmap[2]])
      expect(parseChordName(name).name).toBe(name);
  });

  it('matches a fresh derivation from the real pack and covers every pack chord', () => {
    const fresh0 = new Set<string>();
    const fresh2 = new Set<string>();
    const landedIndexes = new Map<string, Set<number>>();

    for (const [name, values] of Object.entries(pack)) {
      const normalized = parseChordName(name).name;
      const file = decodeChordTrack(toTrack(values));
      const tracks = chordNameToTracks(name).map(track => decodeChordTrack(track));
      const landingIndex = tracks.findIndex(track => JSON.stringify(track) === JSON.stringify(file));
      expect(landingIndex).toBeGreaterThanOrEqual(0);

      if (!landedIndexes.has(normalized)) landedIndexes.set(normalized, new Set());
      landedIndexes.get(normalized)!.add(landingIndex);
      if (landingIndex === 0) fresh0.add(normalized);
      if (landingIndex === 2) fresh2.add(normalized);

      if (landingIndex === 1) {
        expect(chordTrackRoadmap[0].has(normalized)).toBe(false);
        expect(chordTrackRoadmap[2].has(normalized)).toBe(false);
      } else expect(chordTrackRoadmap[landingIndex as 0 | 2].has(normalized)).toBe(true);
    }

    expect(fresh0).toEqual(chordTrackRoadmap[0]);
    expect(fresh2).toEqual(chordTrackRoadmap[2]);
    for (const indexes of landedIndexes.values())
      if (indexes.size > 1) expect([...indexes].every(index => index === 0 || index === 2)).toBe(true);
  }, 60_000);
});
