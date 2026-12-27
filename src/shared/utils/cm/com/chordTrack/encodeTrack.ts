import type { ChordTrack } from 'shared/api';

import { highestBitIndex, lowestBitIndex } from './fingers';

export const encodeTrack = (
  frets: number[],
  minPressed: number,
  maxPressed: number,
  fretMasks: number[],
  isBarre: boolean,
): ChordTrack => {
  const stringsCount = frets.length;
  const baseFret = frets.includes(0) && minPressed <= 3 ? 0 : minPressed - 1;
  const mutes: number[] = [];

  for (let stringIndex = 0; stringIndex < stringsCount; stringIndex++)
    if (frets[stringIndex] < 0) mutes.push(stringIndex + 1);

  const track: ChordTrack = [mutes.length ? Number(`${baseFret}.${mutes.join('')}`) : baseFret];
  const minMask = fretMasks[minPressed] ?? 0;
  const barreLow = isBarre ? lowestBitIndex(minMask) : 0;
  const barreHigh = isBarre ? highestBitIndex(minMask, stringsCount) : 0;

  for (let fret = baseFret + 1; fret <= maxPressed; fret++) {
    const mask = fretMasks[fret] ?? 0;

    if (!mask) {
      track.push(0);
      continue;
    }

    if (isBarre && fret === minPressed) {
      track.push(
        barreLow === 0 && barreHigh === stringsCount - 1 ? -stringsCount : -((barreLow + 1) * 10 + (barreHigh + 1)),
      );
      continue;
    }

    const digits: number[] = [];
    for (let stringIndex = 0; stringIndex < stringsCount; stringIndex++)
      if (mask & (1 << stringIndex)) digits.push(stringIndex + 1);

    track.push(Number(digits.join('')));
  }

  return track;
};
