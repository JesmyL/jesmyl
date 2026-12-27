import type { ChordTrack } from 'shared/api';

import { ChordInstrument } from '../chordTrack.model';
import { findChordTracks } from './findChordTracks';
import { parseChordName } from './parseChordName';

export const chordNameToTracks = (name: string, instrument = ChordInstrument.Guitar): ChordTrack[] =>
  findChordTracks(parseChordName(name), instrument);

export const chordNameToTrack = (name: string, instrument = ChordInstrument.Guitar): ChordTrack | nil =>
  chordNameToTracks(name, instrument)[0];
