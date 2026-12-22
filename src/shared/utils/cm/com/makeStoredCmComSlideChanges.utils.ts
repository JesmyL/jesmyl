import { CmComSlideChangeMark, CmComSlideChanges } from 'shared/api';
import {
  checkIsCmBroadcastMonolineSlideOrdStrId,
  makeCmBroadcastMonolineSlideOrdPersistedStrId,
} from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideOrdStrId.utils';
import { checkIsObject } from 'shared/utils/checkIs';
import { forEachObjectEntries } from 'shared/utils/object.utils';

export const makeStoredCmComSlideChanges = (sc: CmComSlideChanges | nil): CmComSlideChanges | nil => {
  if (!sc) return sc;

  const stored: CmComSlideChanges = {};

  forEachObjectEntries(sc, (key, value) => {
    if (key === 'dl' || key === 'sh') {
      stored[key] = value as never;
      return;
    }

    if (!checkIsObject(value)) return;

    const marks: PRecord<string, CmComSlideChangeMark> = {};
    forEachObjectEntries(value, (strId, mark) => {
      if (!mark) return;
      marks[
        checkIsCmBroadcastMonolineSlideOrdStrId(strId) ? makeCmBroadcastMonolineSlideOrdPersistedStrId(strId) : strId
      ] = mark;
    });

    stored[Number(key)] = marks;
  });

  return stored;
};
