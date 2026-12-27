import type { ChordTrack } from 'shared/api';
import { parseChordName } from 'shared/utils/cm/com/chordTrack';
import { chordTrackRoadmap } from 'shared/utils/cm/com/chordTrack/roadmap';
import { ChordInstrument } from 'shared/utils/cm/com/chordTrack.model';

export const takeCmChordCardTracks = (
  tracks: ChordTrack[],
  chordName: string,
  instrument = ChordInstrument.Guitar,
): ChordTrack[] => {
  if (instrument !== ChordInstrument.Guitar) return tracks;
  if (tracks.length !== 3) return tracks;

  let normalizedName: string;
  try {
    normalizedName = parseChordName(chordName).name;
  } catch {
    return tracks;
  }

  const defaultIndex = chordTrackRoadmap[0].has(normalizedName)
    ? 0
    : chordTrackRoadmap[2].has(normalizedName)
      ? 2
      : 1;
  if (defaultIndex === 1) return tracks;

  const center = tracks[defaultIndex];
  const others = tracks.filter((_, index) => index !== defaultIndex);

  return [others[0], center, others[1]];
};
