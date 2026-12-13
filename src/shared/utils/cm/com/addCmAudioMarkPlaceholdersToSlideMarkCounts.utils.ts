import { CmComAudioMarkPlaceholders } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsNumber } from 'shared/utils/checkIs';
import { forEachObjectEntries } from 'shared/utils/object.utils';
import { takeCmAudioMarkPlaceholderTrackCounts } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderTrackCounts.utils';

export const addCmAudioMarkPlaceholdersToSlideMarkCounts = (
  countByStrId: Record<CmBroadcastMonolineSlideOrdStrId, number>,
  amp: CmComAudioMarkPlaceholders | nil,
) => {
  forEachObjectEntries(amp ?? {}, (_src, track) =>
    forEachObjectEntries(takeCmAudioMarkPlaceholderTrackCounts(track), (key, count) => {
      if (!checkIsNumber(count)) return;

      const strId = `w${key}` as CmBroadcastMonolineSlideOrdStrId;
      countByStrId[strId] = (countByStrId[strId] ?? 0) + count;
    }),
  );
};
