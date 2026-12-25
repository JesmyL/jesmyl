import { describe, expect, it } from 'vitest';

import type { ChordTrack } from 'shared/api';
import { chordDiezEquivalent } from 'shared/utils/cm/com/const';

import {
  chordNameToTrack,
  chordNameToTracks,
  decodeChordTrack,
  normalizeChordName,
  parseChordName,
} from './chordTrack';
import { ChordInstrument } from './chordTrack.model';

const chordTracksJson = {
  A: [0.6, 0, 234],
  'A#': [0.6, -15, 0, 234],
  'A#7': [0.6, -15, 0, 24],
  'A#m': [0.6, -15, 2, 34],
  'A+': [0.6, 1, 23, 4],
  A2: [0.6, 0, 34],
  A4: [0.6, 0, 3, 2],
  A6: [0.6, 0, 1234],
  A7: [0.6, 0, 24],
  'A7/6': [0.6, 0, 124],
  A7sus4: [0.6, 0, 4, 2],
  A9: [1, -25, 1, 0, 6],
  Adim7: [6.6, 24, 13],
  Am: [0.6, 2, 34],
  'Am/G': [0, 2, 34, 6],
  Am6: [0.6, 2, 134],
  Am7: [0.6, 2, 4],
  Am9: [1, 5, 0, 0, 12346],
  Amaj: [0.6, 0, 234],
  Asus4: [0.16, 0, 34, 2],
  C: [0.6, 2, 4, 5],
  'C#': [3.6, -15, 0, 234],
  'C#+': [1.16, 23, 4, 5],
  'C#6': [3.6, 5, 0, 1234],
  'C#7': [3.6, -15, 0, 24],
  'C#7/6': [3.46, 35, 0, 12],
  'C#7sus4': [1.6, 2, 0, 1345],
  'C#9': [2.6, 4, 1235],
  'C#dim7': [2.16, -25, 5, 24],
  'C#m': [3.6, -15, 2, 34],
  'C#m6': [4.456, 2, 13],
  'C#m7': [3.6, -15, 2, 4],
  'C#m9': [1.6, 4, 0, 1235],
  'C#sus4': [3.6, -15, 0, 34, 2],
  'C+': [0.6, 23, 4, 5],
  C2: [0.146, 0, 0, 25],
  C4: [0.16, 2, 0, 45],
  C6: [0.6, 2, 34, 5],
  C7: [0.6, 2, 4, 35],
  'C7/6': [2.46, 35, 0, 12],
  C7sus4: [2.6, -15, 0, 4, 2],
  C9: [0.26, 0, 0, 35],
  Cdim7: [1.16, -25, 5, 24],
  Cm: [2.6, -15, 2, 34],
  Cm6: [3.456, 2, 13],
  Cm7: [2.6, -15, 2, 4],
  Cm9: [0.6, 4, 0, 1235],
  Cmaj: [0.6, 2, 4, 5],
  Csus4: [2.6, -15, 0, 34, 2],
  D: [0.56, 0, 13, 2],
  'D#': [2.16, -25, 2, 4, 5],
  'D#+': [0.56, 4, 0, 1],
  'D#6': [0.56, -14, 0, 13],
  'D#7': [0.56, 4, 2, 13],
  'D#7/6': [4.46, 3, 5, 0, 2, 1],
  'D#7sus4': [5.6, -15, 0, 4, 2],
  'D#dim': [0.56, 4, 13, 0, 2],
  'D#dim7': [0.56, 24, 13],
  'D#m': [5.6, -15, 2, 34],
  'D#m7': [0.56, 4, 12, 3],
  'D#m9': [3.6, 4, 0, 1235],
  'D#maj': [2.16, -25, 2, 4, 5],
  'D#sus4': [5.6, -15, 0, 34, 2],
  'D+': [0.56, 0, 1, 23],
  D7: [0.56, 2, 13],
  'D7/6': [4.56, 3, 0, 12],
  D7sus4: [0.56, 2, 3, 1],
  Ddim: [0.56, 13, 0, 2],
  Ddim7: [0.56, 13],
  Dm: [0.56, 1, 3, 2],
  Dm6: [0.56, 1, 3],
  Dm7: [0.56, 12, 3],
  Dm9: [2.6, 4, 0, 1235],
  Dmaj: [0.56, 0, 13, 2],
  Dsus4: [0.56, 0, 3, 12],
  E: [0, 3, 45],
  'E+': [0.5, 23, 4],
  E6: [0, 3, 245],
  E7: [0, 3, 5, 2],
  'E7/6': [0, 3, 25],
  E7sus4: [0, 0, 35, 2],
  E9: [0.5, 3, 1],
  Edim7: [0.5, 0, 24, 13],
  Em: [0, 0, 45],
  Em6: [0, 0, 245],
  Em7: [0, 0, 45, 2],
  Em9: [0, 0, 15],
  Emaj: [0, 3, 45],
  Esus4: [0, 0, 345],
  F: [0, -6, 3, 45],
  'F#': [1, -6, 3, 45],
  'F#+': [1.15, 2346, 23, 4],
  'F#6': [1.14, 2356, 3, 25],
  'F#7': [1.56, 2, 3, 4],
  'F#7/6': [1.5, 46, 3, 2],
  'F#7sus4': [1, -6, 0, 35],
  'F#9': [0.24, 35, 6],
  'F#dim7': [3.56, 24, 13],
  'F#m': [1, -6, 0, 45],
  'F#m6': [1, -6, 0, 245],
  'F#m7': [1, -6, 0, 5, 2],
  'F#m9': [0.2, 3, 46],
  'F#maj': [1, -6, 3, 45],
  'F#sus4': [1, -6, 0, 345],
  'F+': [0.15, 2346, 23, 4],
  F2: [0.156, 2, 0, 4],
  F6: [0.14, 2356, 3, 25],
  F7: [0, -6, 3, 5, 2],
  'F7/6': [0.1, 46, 3, 2],
  F7sus4: [0, -6, 0, 35],
  F9: [0.1, 246],
  Fdim7: [2.56, 24, 13],
  Fm: [0, -6, 0, 45],
  Fm6: [0, -6, 0, 245],
  Fm7: [0, -6, 0, 5, 2],
  Fm9: [0.5, 2346, 0, 1],
  Fmaj: [0.56, 12, 3, 4],
  Fsus4: [0, -6, 0, 345],
  G: [0, 0, 5, 16],
  'G#': [3, -6, 3, 45],
  'G#+': [0.456, 23, 0],
  'G#6': [0, -6, 0, 5, 6],
  'G#7': [3, -6, 3, 5, 2],
  'G#7/6': [3.15, 46, 3, 2],
  'G#7sus4': [0.456, 3, 12],
  'G#9': [0, -25, 1, 0, 6],
  'G#dim7': [5.56, 24, 13],
  'G#m': [3, -6, 0, 45],
  'G#m6': [0.456, 13],
  'G#m7': [1, 5, 0, 12346],
  'G#maj': [3, -6, 3, 45],
  'G#sus4': [3, -6, 0, 34],
  'G+': [2.56, 1, 23, 4],
  G4: [0.456, 2, 0, 1],
  G6: [0, 0, 5, 6],
  G7: [0, 1, 5, 6],
  'G7/6': [0, 0, 5, 46],
  G7sus4: [0.5, 12, 0, 6],
  G9: [0, 1, 0, 6],
  Gdim7: [4.56, 24, 13],
  Gm: [2, -6, 0, 45],
  Gm7: [2, -6, 0, 5, 2],
  Gm9: [0, 0, 0, 12346],
  Gmaj: [0, 0, 5, 16],
  Gsus4: [0.5, 2, 0, 16],
  H: [1.6, -15, 0, 234],
  'H+': [2.456, 1, 23, 0],
  H4: [1.6, -15, 0, 3, 2],
  H6: [0.16, 34, 5],
  H7: [0.6, 4, 135],
  'H7/6': [1.46, 35, 0, 12],
  H7sus4: [1.6, 35, 0, 4],
  H9: [0.6, 4, 1235],
  Hb: [0.6, -15, 0, 234],
  'Hb+': [1.456, 1, 23, 0],
  Hb6: [1.456, 0, 123],
  Hb7: [0.6, -15, 0, 24],
  'Hb7/6': [0.6, 35, 0, 12],
  Hb9: [0.6, 1235],
  Hbdim7: [0.6, 5, 24],
  Hbm: [0.6, -15, 2, 34],
  Hbm6: [1.456, 2, 13],
  Hbm7: [0.6, -15, 2, 4],
  Hbm9: [2, 5, 0, 0, 12346],
  Hbmaj: [0.6, -15, 0, 234],
  Hbsus4: [0.6, -15, 0, 34, 2],
  Hdim7: [0.16, -25, 5, 24],
  Hm: [1.6, -15, 2, 34],
  Hm6: [2.456, 2, 13],
  Hm7: [0.6, 0, 135],
  Hm9: [0.6, 0, 1235],
  Hmaj: [1.6, -15, 0, 234],
  Hsus4: [1.6, -15, 0, 34, 2],
  'C/E': [0, 2, 4, 15],
  D2: [0.56, 0, 3, 2],
  'A2/C#': [5, 3, 45, 0, 6],
  'G/H': [0.6, 0, 5, 12],
  Cadd9: [0.6, 0, 4, 125],
  Dsus: [0.56, 0, 3, 12],
  'A#m7': [0.6, -15, 2, 4],
  'C#/F': [0, -6, 2, 4, 5],
  'D#maj7': [0.56, 4, 0, 12],
  'Dm7/F': [0, 126, 3],
  'A#/D': [0.56, 1, 0, 23],
  'F/A': [0.6, 12, 3, 4],
  'E/H': [1.26, 1345, 0, 13, 0],
  'A/C#': [1.6, 234, 0, 5],
  'G/C': [0.6, 0, 0, 15],
  G2: [0, 0, 3, 126],
  'G#/C': [0.6, -15, 0, 5, 1],
  'F#/A#': [1.456, -13, 3, 0],
  'A/E': [4.16, -25, 3, 45],
  'A#maj6/9': [0.46, 5, 0, 12, 0, 3],
  Amaj7: [3.26, 0, 0, 34],
  Edim: [0.2, 5, 4],
  Gmaj7: [0, 0, 15, 6],
  'Hm/A': [0.6, 0, 13],
  Esus: [0, 0, 345],
  'A#/C': [0.6, 1, 0, 2345],
  'Em/G': [0, 0, 45, 6],
  'H/D#': [0.256, 4, 1, 0, 3],
  'E2/G#': [3, -6, 2, 0, 5],
  Gsus2: [0, 0, 3, 126],
  'C/H': [0.6, 2, 45],
  E2: [0.35, 0, 14],
  'E/11': [0, 3, 1],
  E11: [0, 3, 1],
  'E/G#': [0.456, 3],
  'Dm/H': [0.6, 1, 35],
  D7sus2: [0.56, 0, 3],
  Cmaj7: [0.6, 0, 4, 5],
  Gsus: [0, 2, 0, 156],
  Dmaj7: [0.56, 0, 123],
  Emaj7: [0, 34, 5],
  H2: [6.356, 2, 0, 14],
  'F#sus': [1, -1, 0, 345],
  Asus: [0.6, 0, 34, 2],
  'D/F#': [0, 0, 136, 2],
  'Gm6/A#': [0.6, 5, 0, 2],
  'Am/C': [0.6, 2, 34, 5],
  'Am/F#': [0.5, 2, 346],
  A5: [0.126, 0, 34],
  D9: [2.6, 2, 4, 35],
  'A7/C#': [1.6, 234, 1, 5],
  'Am/F': [0.56, 2, 3, 4],
  'D/C#': [1.16, -25, 2, 45],
  'E/A': [0.6, 3, 4],
  'F/G': [4.56, -4, 2],
  'Cm6/A': [0.6, -14, 3, 1],
  'F#m/E': [5.16, 3, 245],
  Hdim: [0.456, 1, 0, 2, 3],
  D4: [0.56, 0, 3, 12],
  'F/C': [0.16, -25, 3, 45],
  'A#2': [0.6, -15, 0, 34],
  'Em/C': [0.6, 0, 4, 5],
  'H/G': [0.5, 4, 1, 6],
  'D/A': [0.26, 0, 13],
  'Em/D': [1.26, 4, 1, 3, 5],
  'A/G': [0.4, 0, 2, 6],
  'G/A#': [0.6, 5, 0, 13],
  'Am/E': [0, 2, 34],
  Esus7: [0, 0, 35],
  'C/A': [0.6, 2, 4],
  'D/H': [0.6, 0, 135, 2],
  'A/D': [0.56, 0, 23],
  'A/F#': [0, 0, 2346],
  'C2/A': [0.16, 2],
  'C2/E': [0, 2, 0, 5],
  'C/G': [0, 2, 4, 56],
  'C#m/H': [0.6, 3, 245],
  'Em/C#': [0.6, 0, 4, 0, 5],
  'H7/F#': [0, 4, 136],
  'A#/D#': [2.16, 234, 0, 0, 5],
  'D#2': [0.56, 14, 0, 3, 2],
  'D#sus2': [0.56, 14, 0, 3, 2],
  Fadd4: [0, -1, 3, 4],
  'A#4': [0.26, 145, 0, 3],
  'F/D#': [2.26, 4, 0, 13, 5],
  Csus: [2.6, -15, 0, 34, 2],
  'Dm/C': [0.6, 1, 3, 25],
  'Dm/A#': [0.6, 15, 3, 2],
  'Dm/A': [0.6, 1, 3, 24],
  'Dm/F': [0, 16, 3, 2],
  'F#dim': [0.45, 2, 136],
  'G#dim': [0.1, 3, 5, 0, 6],
  Fdim: [0.1, 36, 5, 4],
  Em4: [0, 0, 4],
  Gdim: [2.12, 36, 5, 4],
  'Fm/D': [0.56, 123],
  'Fm/G#': [0, -1, 0, 45, 6],
  'G/F': [0, 16, 5],
  'D7/C': [0.6, 0, 13, 25],
  'D7/A': [0.6, 2, 13],
  'G7/F': [0, 6, 5, 12],
  'Amaj7/A#': [5, 136, 45, 0, 2],
  'H7/A': [0.6, 4, 13],
  'E/G': [0.4, 3, 5, 6],
  'Gm/A#': [0.6, 5, 0, 12],
  'Em/D#': [0.56, 4],
  'Em7/D': [4.6, -15, 0, 13],
  'Em/H': [0.6, 0, 45],
  'F#m/C#': [1.6, -15, 0, 45],
  'G/F#': [0, 0, 56, 1],
  'F/D': [0.56, 12, 3],
  'Dm7/C': [0.6, 12, 3, 5],
  Ammaj7: [0.6, 23, 4],
  'F#m7sus4': [1, -1, 0, 35],
  Gm7sus4: [0, 12, 0, 56],
  Fsus: [0.56, 12, 0, 34],
  Fmaj7: [0.56, 2, 3, 4],
  'G#m7sus4': [3, -1],
  'F#maj7': [1, -1, 34, 5],
  'F#/C#': [1.16, -25, 3, 45],
  'G/D': [0.56, 0, 0, 1],
  Am7sus4: [0.6, 0, 4, 2],
  'A#m7sus4': [0.36, 5, 0, 4, 12],
  'G#sus': [3, -1, 0, 34],
  'G#maj7': [0.456, -13, 0, 1],
  'G#/D#': [3.16, -25, 3, 45],
  'E/A#': [0.46, 35],
  'A#maj7': [0.26, 15, 3],
  'C7/A#': [0.456, 2, 0, 3],
  'A#/G': [0.2, 15, 0, 6],
  Hmaj7: [1.16, -15, 3, 24],
  'A#11': [5, -1, 3, 1],
  'A#/A': [0.6, 1, 0, 234],
  'A#5': [0.126, 5, 0, 34],
  'A#6': [0.6, 15, 0, 2],
  'A#6/D': [0.56, 0, 0, -13],
  'A#7/D': [2.6, 234, 1, 5],
  'A#7/F': [0.2, 1356],
  'A#7/G#': [0.1, 5, 0, 234, 6],
  Adim: [0.16, 24, 3],
  'Cm/A#': [0.16, 245],
  'D/C': [0.6, 0, 13, 25],
  'A#7/H': [5, 124, 36, 5],
  'A#7b9': [0.16, 35],
  'A#7b9/D#': [9, 1, 6, 2, 345],
  'A#7b9/H': [1.6, 5, 234, 1],
  'A#7sus': [5, -1, null, 35],
  'A#7sus4': [5, -1, null, 35],
  'A#9': [5, -1, 3, 15],
  'A#9/D': [7, -1, 2, 36],
  'A#add2': [2.1, -25, 0, 0, 6],
  'A#add4': [0.6, -15, null, 23],
  'A#add59': [0.16, 5, 0, 24, 0, 3],
  D6: [0.56, 0, 13],
  Csus2: [0.6, 2, 0, 15],
  Dsus2: [0.56, 0, 3, 2],
  Esus2: [0, 0, 5, 0, 34],
  Fsus2: [0.56, 12, 0, 4],
  Asus2: [0.6, 0, 34],
  Hsus2: [1.6, 125, 0, 34],
  Dadd9: [0.6, 0, 3, 2, 4, 5],
  Eadd9: [0, 3, 5, 0, 4],
  Fadd9: [0.56, 2, 3, 14],
  Gadd9: [0, 0, 35, 16],
  Aadd9: [0.6, 0, 24, 0, 3],
  Cdim: [2.16, 5, 24, 3],
};

const openMidis = [64, 59, 55, 50, 45, 40];
const ukuleleOpenMidis = [69, 64, 60, 67];

const pressedFrets = (track: ChordTrack) => decodeChordTrack(track).frets.map(fret => (fret > 0 ? fret : null));

const soundingMidis = (track: ChordTrack) =>
  decodeChordTrack(track)
    .frets.map((fret, stringIndex) => (fret >= 0 ? openMidis[stringIndex] + fret : null))
    .filter((midi): midi is number => midi !== null);

const bassPc = (track: ChordTrack) => Math.min(...soundingMidis(track)) % 12;

const hasBarre = (track: ChordTrack) => track.some(value => (value ?? 0) < 0);

const chordPitchClasses = (name: string) => {
  const { rootPc, intervals } = parseChordName(name);

  return [rootPc, ...intervals.map(interval => (rootPc + interval) % 12)];
};

const curated: Record<string, ChordTrack> = {
  C: [0.6, 2, 4, 5],
  G: [0, 0, 5, 16],
  D: [0.56, 0, 13, 2],
  Em: [0, 0, 45],
  Am: [0.6, 2, 34],
  G7: [0, 1, 5, 6],
  Cmaj7: [0.6, 0, 4, 5],
  Dsus4: [0.56, 0, 3, 12],
};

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

describe('chordNameToTrack', () => {
  it('encodes A#m as the lowest-scoring barre shape', () => {
    expect(chordNameToTrack('A#m')).toEqual([0, -6, 2, 34]);
  });

  it.each(Object.keys(curated))('%s exposes the curated fingering third', name => {
    expect(pressedFrets(chordNameToTracks(name)[2])).toEqual(pressedFrets(curated[name]));
  });

  it('finds a lower equivalent Adim7 voicing than the curated one', () => {
    const track = chordNameToTrack('Adim7');

    expect(track).toEqual([0.6, 24, 13]);
    expect(pressedFrets(track!)).toEqual([2, 1, 2, 1, null, null]);
  });

  it.each([...Object.keys(curated), 'Adim7', 'A#m'])('%s sounds every chord tone', name => {
    const track = chordNameToTrack(name);
    const soundingPcs = new Set(soundingMidis(track!).map(midi => midi % 12));

    chordPitchClasses(name).forEach(pc => expect(soundingPcs).toContain(pc));
  });

  it.each([...Object.keys(curated), 'Adim7'])('%s keeps the root in the bass', name => {
    const track = chordNameToTrack(name)!;
    if (hasBarre(track)) return;

    expect(bassPc(track)).toBe(parseChordName(name).rootPc);
  });

  it('supports slash bass notes', () => {
    expect(parseChordName('Am/G')).toMatchObject({ rootPc: 9, bassPc: 7, intervals: [3, 7] });
  });

  it.each(['', 'X', 'Cmm', 'Cb', 'H#'])('%s is rejected', name => {
    expect(() => chordNameToTrack(name)).toThrow();
  });

  it('throws a plain string', () => {
    let thrown: unknown;

    try {
      chordNameToTrack('Xmaj7');
    } catch (error) {
      thrown = error;
    }

    expect(typeof thrown).toBe('string');
  });
});

const variantChordNames = [...Object.keys(curated), 'F', 'A#m', 'Adim7', 'B7', 'E', 'F#m', 'Am/G'];

describe('chordNameToTracks', () => {
  it.each(['A#m', 'C', 'G7'])('%s yields several distinct fingerings', name => {
    const tracks = chordNameToTracks(name);

    expect(tracks.length).toBeGreaterThan(1);
    expect(tracks.length).toBeLessThanOrEqual(5);
  });

  it('keeps A#m variants in the search-score order around its classic', () => {
    expect(chordNameToTracks('A#m')).toEqual([
      [0, -6, 2, 34],
      [2, 4, 5, 0, 1236],
      [0.6, -15, 2, 34],
      [0.16, 5, 2, 34],
      [0.36, 15, 2, 4],
    ]);
  });

  it.each(variantChordNames)('%s starts with the single best track', name => {
    expect(chordNameToTracks(name)[0]).toEqual(chordNameToTrack(name));
  });

  it.each(variantChordNames)('%s returns no duplicate fingerings', name => {
    const keys = chordNameToTracks(name).map(track => JSON.stringify(decodeChordTrack(track)));

    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(variantChordNames)('%s variants all sound the chord tones', name => {
    const chordPcs = chordPitchClasses(name);

    chordNameToTracks(name).forEach(track => {
      const soundingPcs = new Set(soundingMidis(track).map(midi => midi % 12));

      chordPcs.forEach(pc => expect(soundingPcs).toContain(pc));
    });
  });

  it.each(variantChordNames)('%s variants keep the requested bass', name => {
    const { rootPc, bassPc: requiredBassPc } = parseChordName(name);

    chordNameToTracks(name).forEach(track => {
      const lowestPc = bassPc(track);

      if (requiredBassPc !== rootPc) expect(lowestPc).toBe(requiredBassPc);
      else if (!hasBarre(track)) expect(lowestPc).toBe(rootPc);
    });
  });

  it.each(['', 'X', 'Cmm', 'Cb', 'H#'])('%s is rejected', name => {
    expect(() => chordNameToTracks(name)).toThrow();
  });
});

const toChordTrack = ([base, ...columns]: (number | null)[]): ChordTrack =>
  [base ?? 0, ...columns.map(value => value ?? 0)] as ChordTrack;

const classicTracks = Object.fromEntries(
  Object.entries(chordTracksJson).map(([name, values]) => [name, toChordTrack(values)]),
) as Record<string, ChordTrack>;

const classicChordNames = Object.keys(classicTracks).filter(name => {
  try {
    parseChordName(name);
    return true;
  } catch {
    return false;
  }
});

const guaranteedClassicChordNames = ['F', 'A#', 'A', 'B', 'D', 'C', 'Am', 'G7', 'Em'];

/** Пак хранит только диезные имена: `B`/`Hb`/`Bb` — это `A#`, `Db` — `C#` и т.д. */
const packClassic = (name: string) => classicTracks[name] ?? classicTracks[chordDiezEquivalent()[name]];

describe('curated chord pack', () => {
  it.each(guaranteedClassicChordNames)('%s keeps its curated classic exactly third', name => {
    const classic = packClassic(name);
    const tracks = chordNameToTracks(name, classic);

    expect(classic).toBeDefined();
    expect(tracks.length).toBeGreaterThanOrEqual(3);
    expect(decodeChordTrack(tracks[2])).toEqual(decodeChordTrack(classic));
  });

  it.each(classicChordNames)('%s exposes its curated classic as the third variant', name => {
    const classic = classicTracks[name];
    const tracks = chordNameToTracks(name, classic);

    expect(tracks.length).toBeGreaterThan(0);
    expect(decodeChordTrack(tracks[Math.min(2, tracks.length - 1)])).toEqual(decodeChordTrack(classic));
  });

  it.each(classicChordNames)('%s returns no duplicate fingerings around its classic', name => {
    const keys = chordNameToTracks(name, classicTracks[name]).map(track => JSON.stringify(decodeChordTrack(track)));

    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(classicChordNames)('%s curated classic is playable and matches the chord', name => {
    const classic = classicTracks[name];
    const { rootPc, intervals, bassPc: requiredBassPc } = parseChordName(name);
    const chordPcs = [rootPc, ...intervals.map(interval => (rootPc + interval) % 12)];
    const requiredPcs = [
      rootPc,
      ...intervals
        .filter(interval => intervals.length <= 1 || interval % 12 !== 7)
        .map(interval => (rootPc + interval) % 12),
    ];
    const sounding = soundingMidis(classic);
    const soundingPcs = new Set(sounding.map(midi => midi % 12));
    const allowedPcs = new Set([...chordPcs, requiredBassPc]);

    expect(sounding.length).toBeGreaterThanOrEqual(3);
    requiredPcs.forEach(pc => expect(soundingPcs).toContain(pc));
    [...soundingPcs].forEach(pc => expect(allowedPcs).toContain(pc));
    expect(bassPc(classic)).toBe(requiredBassPc);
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
    expect(chordNameToTracks('C', undefined, ChordInstrument.Guitar)).toEqual(chordNameToTracks('C'));
  });

  it.each(Object.entries(ukuleleClassicShapes))('%s exposes its canonical ukulele shape', (name, shape) => {
    const variants = chordNameToTracks(name, undefined, ChordInstrument.Ukulele).map(ukuleleFrets);

    expect(variants).toContainEqual(shape);
  });

  it.each(Object.keys(ukuleleClassicShapes))('%s ukulele variants sound the chord tones', name => {
    const chordPcs = chordPitchClasses(name);

    chordNameToTracks(name, undefined, ChordInstrument.Ukulele).forEach(track => {
      const soundingPcs = new Set(
        ukuleleFrets(track)
          .map((fret, stringIndex) => (fret >= 0 ? ukuleleOpenMidis[stringIndex] + fret : null))
          .filter((midi): midi is number => midi !== null)
          .map(midi => midi % 12),
      );

      chordPcs.forEach(pc => expect(soundingPcs).toContain(pc));
    });
  });
});

describe('embedded classic shapes', () => {
  it.each(['F', 'A', 'C', 'Am', 'G7', 'H', 'B'])('%s places the embedded classic third', name => {
    const classic = packClassic(name);

    expect(classic).toBeDefined();
    expect(decodeChordTrack(chordNameToTracks(name)[2])).toEqual(decodeChordTrack(classic!));
  });

  it.each(['A#m', 'Hm', 'Cmaj7', 'Dsus4'])('%s finds its embedded classic without the pack', name => {
    expect(decodeChordTrack(chordNameToTracks(name)[2])).toEqual(decodeChordTrack(packClassic(name)!));
  });
});
