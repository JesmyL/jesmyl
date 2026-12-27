import { makeRegExp } from 'regexpert';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { translateBase } from 'shared/utils/locale/base';

import type { ParsedChordName } from '../chordTrack.model';
import { normalizeNote, parseNotePc } from './notes';
import { qualityIntervals } from './qualityIntervals';

export const parseChordName = (name: string): ParsedChordName => {
  const match = name.match(makeRegExp('/^([A-H])([#b]?)(.*)$/'));
  if (!match) throw translateBase(BaseLocaleKey.InvalidChordName, { n: name });

  const [, letter, accidental, tail] = match;
  const rootNote = letter + accidental;
  const rootPc = parseNotePc(rootNote);
  if (rootPc == null) throw translateBase(BaseLocaleKey.InvalidChordName, { n: name });

  let quality = tail;
  let bassPc = rootPc;
  const bassSeparatorIndex = tail.lastIndexOf('/');

  if (bassSeparatorIndex !== -1) {
    const parsedBassPc = parseNotePc(tail.slice(bassSeparatorIndex + 1));

    if (parsedBassPc != null) {
      bassPc = parsedBassPc;
      quality = tail.slice(0, bassSeparatorIndex);
    }
  }

  if (quality[0] === '/') quality = quality.slice(1);

  const intervals = qualityIntervals[quality];
  if (!intervals) throw translateBase(BaseLocaleKey.InvalidChordName, { n: name });

  return { name: normalizeNote(rootNote) + tail, rootPc, intervals: [...intervals], bassPc, quality };
};
