import type { ChordTrack } from 'shared/api';

export const enum ChordInstrument {
  Guitar = 0,
  Ukulele = 1,
}

/** Открытые струны от 1-й (верхней) к последней. */
export const chordInstrumentOpenMidis: Record<ChordInstrument, readonly number[]> = {
  [ChordInstrument.Guitar]: [64, 59, 55, 50, 45, 40],
  [ChordInstrument.Ukulele]: [69, 64, 60, 67],
};

export interface ParsedChordName {
  name: string;
  rootPc: number;
  intervals: number[];
  bassPc: number;
  quality: string;
}

export interface ChordFingering {
  baseFret: number;
  mutes: number[];
  frets: number[];
}

export type ChordTrackVariant = { score: number; track: ChordTrack; fingers: number };

export type FingeringScoring = { allMask: number; weights: Float64Array; vector: Float32Array };

export type FingeringMetrics = {
  sounding: number;
  muted: number;
  minPressed: number;
  maxPressed: number;
  isBarre: boolean;
  fingers: number;
  fretMasks: number[];
};

export type FingeringScan = {
  sounding: number;
  muted: number;
  lowestMidi: number;
  pcMask: number;
  minPressed: number;
  maxPressed: number;
  fretMasks: number[];
};
