import { ChordInstrument, chordInstrumentOpenMidis } from '../chordTrack.model';
import type { ChordFingering } from '../chordTrack.model';
import type { ChordTrack } from 'shared/api';

export const decodeChordTrack = (track: ChordTrack, instrument = ChordInstrument.Guitar): ChordFingering => {
  const stringsCount = chordInstrumentOpenMidis[instrument].length;
  const [trackBase, ...columns] = track;
  const [baseFretStr, mutesStr] = ('' + trackBase).split('.');
  const trackBaseFret = +baseFretStr;
  const mutes = mutesStr ? mutesStr.split('').map(Number) : [];
  const frets = new Array<number>(stringsCount).fill(0);

  mutes.forEach(string => (frets[string - 1] = -1));

  columns.forEach((value, columnIndex) => {
    if (!value) return;

    const fret = trackBaseFret + columnIndex + 1;

    if (value < 0) {
      const digits = ('' + -value).split('').map(Number);
      const start = digits.length > 1 ? digits[0] : 1;
      const finish = value === -1 ? stringsCount : digits.length > 1 ? digits[1] : digits[0];

      for (let string = start; string <= finish; string++) {
        if (frets[string - 1] >= 0) frets[string - 1] = fret;
      }

      return;
    }

    for (const digit of '' + value) {
      if (frets[+digit - 1] >= 0) frets[+digit - 1] = fret;
    }
  });

  const pressed = frets.filter(fret => fret > 0);
  const minPressed = pressed.length ? Math.min(...pressed) : 0;
  const baseFret = pressed.length && !(frets.includes(0) && minPressed <= 3) ? minPressed - 1 : 0;

  return { baseFret, mutes, frets };
};
