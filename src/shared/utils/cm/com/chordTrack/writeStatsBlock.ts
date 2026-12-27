import type { ParsedChordName } from '../chordTrack.model';
import { countRunsWeighted } from './fingers';
import { popcount } from './popcount';
import { scanFingering } from './scanFingering';
import { takeBarre } from './takeBarre';

export const writeStatsBlock = (
  out: Float32Array,
  frets: number[],
  openMidis: readonly number[],
  parsed: ParsedChordName,
  allMask: number,
) => {
  const scan = scanFingering(frets, openMidis);
  if (!scan) return;

  const { sounding, muted, lowestMidi, pcMask, minPressed, maxPressed, fretMasks } = scan;
  let open = 0;
  let sum = 0;
  let lowestStringIndex = -1;

  for (let stringIndex = 0; stringIndex < frets.length; stringIndex++) {
    const fret = frets[stringIndex];
    if (fret === 0) open++;
    if (fret > 0) sum += fret;
    if (lowestStringIndex === -1 && fret >= 0 && openMidis[stringIndex] + fret === lowestMidi)
      lowestStringIndex = stringIndex;
  }

  const { isBarre } = takeBarre(frets, fretMasks, minPressed, frets.length);
  let fingers = isBarre ? 1 : countRunsWeighted(fretMasks[minPressed] ?? 0, frets.length);
  for (let fret = minPressed + 1; fret <= maxPressed; fret++) {
    const mask = fretMasks[fret];
    if (mask) fingers += countRunsWeighted(mask, frets.length);
  }

  const baseFret = frets.includes(0) && minPressed <= 3 ? 0 : minPressed - 1;
  let distinct = 0;
  for (let fret = 0; fret < 16; fret++) if (fretMasks[fret]) distinct++;
  const missing = popcount(allMask) - popcount(pcMask & allMask);

  out.set(
    [
      fingers,
      muted,
      frets.length - sounding,
      maxPressed - minPressed,
      minPressed,
      maxPressed,
      baseFret,
      Number(isBarre),
      open,
      distinct,
      missing,
      sum / 10,
    ],
    174,
  );
  out[186 + (((lowestMidi % 12) - parsed.rootPc + 12) % 12)] = 1;
  out[244 + lowestStringIndex] = 1;
};
