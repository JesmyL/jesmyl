import { CmComAudioMarkPlaceholderTrack } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsArray, checkIsNumber, checkIsString } from 'shared/utils/checkIs';
import { arrayByLength, objectEntries } from 'shared/utils/object.utils';

const toStrId = (key: string) => `o${key}` as CmBroadcastMonolineSlideOrdStrId;

export const takeCmEditorTabComAudioMarksPlaceholderSelectors = (
  track: CmComAudioMarkPlaceholderTrack | nil,
): CmBroadcastMonolineSlideOrdStrId[] => {
  if (checkIsArray(track)) return track.filter(checkIsString).map(toStrId);

  return objectEntries(track ?? {}).flatMap(([key, count]) =>
    checkIsNumber(count) ? arrayByLength(count, () => toStrId(key)) : [],
  );
};
