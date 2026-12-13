import { CmComAudioMarkPlaceholderTrack } from 'shared/api';
import { checkIsArray, checkIsNumber, checkIsString } from 'shared/utils/checkIs';
import { forEachObjectEntries } from 'shared/utils/object.utils';

export const takeCmAudioMarkPlaceholderTrackCounts = (
  track: CmComAudioMarkPlaceholderTrack | nil,
): PRecord<string, number> => {
  const counts: PRecord<string, number> = {};

  if (checkIsArray(track))
    track.forEach(key => {
      if (!checkIsString(key)) return;
      counts[key] = (counts[key] ?? 0) + 1;
    });
  else if (track)
    forEachObjectEntries(track, (key, count) => {
      if (checkIsNumber(count) && count > 0) counts[key] = count;
    });

  return counts;
};
