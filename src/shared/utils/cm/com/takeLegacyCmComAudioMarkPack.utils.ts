import { CmAudioTail, CmComAudioMarkPackLegacy } from 'shared/api';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { parseCmComAudioMarkPack } from './parseCmComAudioMarkPack.utils';

export const takeLegacyCmComAudioMarkPack = (pack: unknown): CmComAudioMarkPackLegacy | nil => {
  const parsedPack = parseCmComAudioMarkPack(pack);
  if (!parsedPack) return null;

  const legacyPack: CmComAudioMarkPackLegacy = {};

  forEachObjectEntries(parsedPack, (src, marks) => {
    if (!marks) return;

    const legacyMarks: NonNullable<CmComAudioMarkPackLegacy[CmAudioTail]> = {};

    forEachObjectEntries(marks, (time, value) => {
      if (!value) return;
      legacyMarks[time] = value.sel;
    });

    legacyPack[src] = legacyMarks;
  });

  return legacyPack;
};
