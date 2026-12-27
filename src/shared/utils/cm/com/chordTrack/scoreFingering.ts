import type { ParsedChordName } from '../chordTrack.model';
import { buildScoringVector } from './buildScoringVector';

export const scoreFingering = (
  frets: number[],
  openMidis: readonly number[],
  parsed: ParsedChordName,
  allMask: number,
  weights: Float64Array,
  vector: Float32Array,
) => {
  buildScoringVector(vector, frets, openMidis, parsed, allMask);
  let score = 0;
  for (let index = 0; index < vector.length; index++) score += vector[index] * weights[index];

  return score;
};
