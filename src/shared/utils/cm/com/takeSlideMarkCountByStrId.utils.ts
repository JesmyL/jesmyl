import { CmComAudioMarkPack } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { objectValues } from 'shared/utils/object.utils';

export const takeSlideMarkCountByStrId = (pack: CmComAudioMarkPack | nil) => {
  const countByStrId: Record<CmBroadcastMonolineSlideOrdStrId, number> = {};

  objectValues(pack ?? {}).forEach(marks =>
    objectValues(marks).forEach(mark => {
      if (!mark || !Array.isArray(mark.sel)) return;
      const strId = convertCmBroadcastMonolineSlideOrdLineId(mark.sel);
      countByStrId[strId] = (countByStrId[strId] ?? 0) + 1;
    }),
  );

  return countByStrId;
};
