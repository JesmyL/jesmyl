import { makeRegExp } from 'regexpert';
import { chordDiezEquivalent } from 'shared/utils/cm/com/const';

const notePcs: Record<string, number> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 10,
  H: 11,
};

export const normalizeNote = (note: string) => chordDiezEquivalent()[note] ?? note;

export const parseNotePc = (note: string): number | nil => {
  const pc = notePcs[normalizeNote(note)];

  return pc === undefined ? null : pc;
};

export const normalizeChordName = (name: string) =>
  name.replace(makeRegExp('/(^|\\/)([a-z])/g'), (_, separator: string, note: string) => separator + note.toUpperCase());
