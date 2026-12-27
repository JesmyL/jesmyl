import type { ParsedChordName } from '../chordTrack.model';
import { writePairBlock } from './writePairBlock';
import { writeRoleBlock } from './writeRoleBlock';
import { writeStatsBlock } from './writeStatsBlock';
import { writeStringBlock } from './writeStringBlock';

export const scoringVectorLength = 367;

export const buildScoringVector = (
  out: Float32Array,
  frets: number[],
  openMidis: readonly number[],
  parsed: ParsedChordName,
  allMask: number,
) => {
  out.fill(0);
  const openPcs = openMidis.map(midi => midi % 12);

  writeStringBlock(out, frets, parsed.rootPc, openPcs);
  writeStatsBlock(out, frets, openMidis, parsed, allMask);
  writeRoleBlock(out, frets, parsed.rootPc, openPcs);
  writePairBlock(out, frets);
};
