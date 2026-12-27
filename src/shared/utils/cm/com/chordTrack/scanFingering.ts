import type { FingeringScan } from '../chordTrack.model';

export const scanFingering = (frets: number[], openMidis: readonly number[]): FingeringScan | nil => {
  const stringsCount = openMidis.length;
  const fretMasks: number[] = [];
  let sounding = 0;
  let muted = 0;
  let pressed = 0;
  let lowestMidi = Infinity;
  let pcMask = 0;
  let minPressed = Infinity;
  let maxPressed = 0;

  for (let stringIndex = 0; stringIndex < stringsCount; stringIndex++) {
    const fret = frets[stringIndex];

    if (fret < 0) {
      muted++;
      continue;
    }

    const midi = openMidis[stringIndex] + fret;
    if (midi < lowestMidi) lowestMidi = midi;
    sounding++;
    pcMask |= 1 << midi % 12;

    if (fret > 0) {
      pressed++;
      if (fret < minPressed) minPressed = fret;
      if (fret > maxPressed) maxPressed = fret;
      fretMasks[fret] = (fretMasks[fret] ?? 0) | (1 << stringIndex);
    }
  }

  if (sounding < 3 || pressed < 1) return null;

  return { sounding, muted, lowestMidi, pcMask, minPressed, maxPressed, fretMasks };
};
