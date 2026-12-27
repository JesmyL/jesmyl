import type { ChordTrack } from 'shared/api';
import { chordInstrumentOpenMidis, ChordInstrument } from '../chordTrack.model';
import type { ChordTrackVariant, ParsedChordName } from '../chordTrack.model';
import { chordMasks } from './chordMasks';
import { evaluateFingering } from './evaluateFingering';
import { takeFingeringScoring } from './takeFingeringScoring';
const maxPosition = 12;
const fretWindow = 4;
const maxTracksCount = 3;
export const findChordTracks = (parsed: ParsedChordName, instrument: ChordInstrument): ChordTrack[] => {
  const openMidis = chordInstrumentOpenMidis[instrument];
  const openPcs = openMidis.map(midi => midi % 12);
  const stringsCount = openMidis.length;
  const { allMask, requiredMask, allowedMask } = chordMasks(parsed);
  const scoring = instrument === ChordInstrument.Guitar ? takeFingeringScoring(parsed, allMask) : undefined;
  const frets = new Array<number>(stringsCount).fill(-1);
  const variants: ChordTrackVariant[] = [];
  const insertVariant = (variant: ChordTrackVariant) => {
    if (variants.length === maxTracksCount && variant.score >= variants[maxTracksCount - 1].score) return;
    let insertIndex = variants.length;
    while (insertIndex > 0 && variants[insertIndex - 1].score > variant.score) insertIndex--;
    variants.splice(insertIndex, 0, variant);
    if (variants.length > maxTracksCount) variants.pop();
  };
  const walk = (stringIndex: number, minFret: number, hasMin: boolean) => {
    if (stringIndex === stringsCount) {
      if (!hasMin) return;
      const variant = evaluateFingering(frets, parsed, instrument, requiredMask, scoring);
      if (variant) insertVariant(variant);
      return;
    }
    frets[stringIndex] = -1;
    walk(stringIndex + 1, minFret, hasMin);
    if (allowedMask & (1 << openPcs[stringIndex])) {
      frets[stringIndex] = 0;
      walk(stringIndex + 1, minFret, hasMin);
    }
    for (let fret = minFret; fret <= minFret + fretWindow; fret++) {
      if (!(allowedMask & (1 << (openPcs[stringIndex] + fret) % 12))) continue;
      frets[stringIndex] = fret;
      walk(stringIndex + 1, minFret, hasMin || fret === minFret);
    }
  };
  for (let minFret = 1; minFret <= maxPosition; minFret++) walk(0, minFret, false);
  return variants
    .slice()
    .sort((left, right) => left.fingers - right.fingers || left.score - right.score)
    .map(({ track }) => track);
};
