import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import type { ChordTrack } from 'shared/api';

import {
  chordNameToTrack,
  chordNameToTracks,
  decodeChordTrack,
  normalizeChordName,
  parseChordName,
} from './chordTrack';
import { ChordInstrument } from './chordTrack.model';

const chordPack = JSON.parse(readFileSync('src/back/apps/cm/+case/chordTracks.json', 'utf8')) as Record<
  string,
  (number | null)[]
>;

const toChordTrack = (values: (number | null)[]): ChordTrack => values.map(value => value ?? 0) as ChordTrack;
const packEntries = Object.entries(chordPack).map(([name, values]) => [name, toChordTrack(values)] as const);

describe('normalizeChordName', () => {
  it.each([
    ['am7', 'Am7'],
    ['bb', 'Bb'],
    ['c#m7b5', 'C#m7b5'],
    ['em/g#', 'Em/G#'],
    ['a#m7/bb', 'A#m7/Bb'],
  ])('%s becomes %s', (name, normalized) => {
    expect(normalizeChordName(name)).toBe(normalized);
  });

  it('makes lowercase input parseable', () => {
    expect(parseChordName(normalizeChordName('em/g#')).name).toBe('Em/G#');
  });
});

describe('parseChordName', () => {
  it('supports slash bass notes', () => {
    expect(parseChordName('Am/G')).toMatchObject({ rootPc: 9, bassPc: 7, intervals: [3, 7] });
  });

  it.each(['', 'X', 'Cmm', 'Cb', 'H#'])('%s is rejected', name => {
    expect(() => parseChordName(name)).toThrow();
  });
});

describe('decodeChordTrack', () => {
  it('decodes open-position shape', () => {
    expect(decodeChordTrack([0.6, 2, 4, 5])).toEqual({
      baseFret: 0,
      mutes: [6],
      frets: [0, 1, 0, 2, 3, -1],
    });
  });

  it('decodes barre shapes', () => {
    expect(decodeChordTrack([0, -6, 3, 45])).toEqual({
      baseFret: 0,
      mutes: [],
      frets: [1, 1, 2, 3, 3, 1],
    });
  });

  it('uses ukulele string count for ukulele instrument', () => {
    expect(decodeChordTrack([0.1, 2], ChordInstrument.Ukulele).frets).toEqual([-1, 1, 0, 0]);
  });
});

describe('chordNameToTrack', () => {
  it('throws a plain string', () => {
    let thrown: unknown;

    try {
      chordNameToTrack('Xmaj7');
    } catch (error) {
      thrown = error;
    }

    expect(typeof thrown).toBe('string');
  });

  it.each(['', 'X', 'Cmm', 'Cb', 'H#'])('%s is rejected', name => {
    expect(() => chordNameToTrack(name)).toThrow();
  });
});

const ukuleleClassicShapes: Record<string, number[]> = {
  C: [3, 0, 0, 0],
  F: [0, 1, 0, 2],
  G: [2, 3, 2, 0],
  Am: [0, 0, 0, 2],
  C7: [1, 0, 0, 0],
};

const ukuleleFrets = (track: ChordTrack) => decodeChordTrack(track, ChordInstrument.Ukulele).frets;

describe('ukulele chord tracks', () => {
  it('keeps guitar as the default instrument', () => {
    expect(chordNameToTracks('C', ChordInstrument.Guitar)).toEqual(chordNameToTracks('C'));
  });

  it.each(Object.entries(ukuleleClassicShapes))('%s exposes its canonical ukulele shape', (name, shape) => {
    const variants = chordNameToTracks(name, ChordInstrument.Ukulele).map(ukuleleFrets);

    expect(variants).toContainEqual(shape);
  });
});

describe('chordNameToTracks', () => {
  it.each(['A#m', 'C', 'G7', 'Am/G', 'E'])('%s returns no duplicate fingerings', name => {
    const keys = chordNameToTracks(name).map(track => JSON.stringify(decodeChordTrack(track)));

    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('chord track pack', () => {
  it.each(packEntries)('%s parses and includes its pack fingering', (name, fileTrack) => {
    expect(parseChordName(name).name).toBeTruthy();
    const tracks = chordNameToTracks(name);

    expect(tracks.length).toBeGreaterThanOrEqual(1);
    expect(tracks.length).toBeLessThanOrEqual(3);
    expect(tracks.map(track => decodeChordTrack(track))).toContainEqual(decodeChordTrack(fileTrack));
  });
});
