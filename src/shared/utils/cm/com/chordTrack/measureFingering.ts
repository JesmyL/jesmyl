import type { FingeringMetrics } from '../chordTrack.model';
import { countRunsWeighted } from './fingers';
import { scanFingering } from './scanFingering';
import { takeBarre } from './takeBarre';

export const measureFingering = (
  frets: number[],
  openMidis: readonly number[],
  requiredMask: number,
  bassPc: number,
  isGuitar: boolean,
): FingeringMetrics | nil => {
  const scan = scanFingering(frets, openMidis);
  if (!scan) return null;
  if ((scan.pcMask & requiredMask) !== requiredMask) return null;
  if (isGuitar && scan.lowestMidi % 12 !== bassPc) return null;

  const { sounding, muted, minPressed, maxPressed, fretMasks } = scan;
  const { isBarre } = takeBarre(frets, fretMasks, minPressed, openMidis.length);
  let fingers = isBarre ? 1 : countRunsWeighted(fretMasks[minPressed] ?? 0, openMidis.length);

  for (let fret = minPressed + 1; fret <= maxPressed; fret++) {
    const mask = fretMasks[fret];
    if (mask) fingers += countRunsWeighted(mask, openMidis.length);
  }

  if (fingers > 4) return null;

  return { sounding, muted, minPressed, maxPressed, isBarre, fingers, fretMasks };
};
