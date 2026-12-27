import type { FingeringScoring, ParsedChordName } from '../chordTrack.model';
import { scoringVectorLength } from './buildScoringVector';
import { qualityWeightsFor } from './takeQualityWeights';

export const takeFingeringScoring = (parsed: ParsedChordName, allMask: number): FingeringScoring => ({
  allMask,
  weights: qualityWeightsFor(parsed.quality),
  vector: new Float32Array(scoringVectorLength),
});
