import { CmComAudioMarkPlaceholderTrack } from 'shared/api';
import { checkIsNumber } from 'shared/utils/checkIs';
import { forEachObjectEntries, objectFromEntries } from 'shared/utils/object.utils';

export const makeCmAudioMarkPlaceholderTrack = (
  counts: PRecord<string, number>,
): CmComAudioMarkPlaceholderTrack | nil => {
  const entries: [string, number][] = [];

  forEachObjectEntries(counts, (key, count) => {
    if (checkIsNumber(count) && count > 0) entries.push([key, count]);
  });

  if (!entries.length) return null;
  if (entries.every(([, count]) => count === 1)) return entries.map(([key]) => key).sort();

  return objectFromEntries(entries);
};
