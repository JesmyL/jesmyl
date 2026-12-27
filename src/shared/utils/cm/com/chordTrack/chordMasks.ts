import type { ParsedChordName } from '../chordTrack.model';
import { qualityOptionalIntervals } from './qualityIntervals';

export const chordMasks = ({ rootPc, intervals, bassPc, quality }: ParsedChordName) => {
  const optionalIntervals = qualityOptionalIntervals[quality] ?? [];
  const rootMask = 1 << rootPc;
  const allMask = intervals.reduce((mask, interval) => mask | (1 << (rootPc + interval) % 12), rootMask);
  const requiredMask = intervals
    .filter(interval => interval % 12 !== 7 && !optionalIntervals.includes(interval))
    .reduce((mask, interval) => mask | (1 << (rootPc + interval) % 12), rootMask);

  return { allMask, requiredMask, allowedMask: allMask | (1 << bassPc) };
};
