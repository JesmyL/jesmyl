import { chordInstrumentOpenMidis, ChordInstrument } from '../chordTrack.model';
import type { ChordTrackVariant, FingeringScoring, ParsedChordName } from '../chordTrack.model';

import { encodeTrack } from './encodeTrack';
import { measureFingering } from './measureFingering';
import { scoreFingering } from './scoreFingering';

export const evaluateFingering = (
  frets: number[],
  parsed: ParsedChordName,
  instrument: ChordInstrument,
  requiredMask: number,
  scoring?: FingeringScoring,
): ChordTrackVariant | nil => {
  const openMidis = chordInstrumentOpenMidis[instrument];
  const isGuitar = instrument === ChordInstrument.Guitar;
  const metrics = measureFingering(frets, openMidis, requiredMask, parsed.bassPc, isGuitar);
  if (!metrics) return null;

  const { sounding, muted, minPressed, maxPressed, isBarre, fingers } = metrics;
  const stringsCount = openMidis.length;
  const baseFret = frets.includes(0) && minPressed <= 3 ? 0 : minPressed - 1;
  const score = scoring
    ? scoreFingering(frets, openMidis, parsed, scoring.allMask, scoring.weights, scoring.vector)
    : baseFret * 10 + fingers * 6 + muted * 6 + (stringsCount - sounding) * 6 + (isBarre ? 2 : 0);

  return { score, track: encodeTrack(frets, minPressed, maxPressed, metrics.fretMasks, isBarre), fingers };
};
