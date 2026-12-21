import {
  CmAudioSrc,
  CmComAudioMarkEditPack,
  CmComAudioMarkPack,
  CmComAudioMarkPlaceholders,
  CmComWid,
} from 'shared/api';
import { extractNumber } from 'shared/utils';
import { checkIsArray, checkIsNil } from 'shared/utils/checkIs';
import { addCmAudioMarkPlaceholdersToSlideMarkCounts } from 'shared/utils/cm/com/addCmAudioMarkPlaceholdersToSlideMarkCounts.utils';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { objectKeys } from 'shared/utils/object.utils';

export const takeCmEditorTabComAudioMarksMarkedCounts = (
  marks: CmComAudioMarkPack | nil,
  pending: CmComAudioMarkEditPack[CmComWid] | nil,
  amp?: CmComAudioMarkPlaceholders | nil,
) => {
  const merged: CmComAudioMarkPack = {};
  let isActive = false;

  new Set([...objectKeys(marks ?? {}), ...objectKeys(pending ?? {})]).forEach(src => {
    const comMarks = marks?.[src];
    const pendingMarks = pending?.[src];
    const times = new Set([
      ...objectKeys(comMarks ?? {}).map(extractNumber),
      ...objectKeys(pendingMarks ?? {}).map(extractNumber),
    ]);
    const mergedMarks: NonNullable<CmComAudioMarkPack[CmAudioSrc]> = {};
    let tupleMarksCount = 0;

    times.forEach(time => {
      const timeKey = takeCmComAudioMarkPackTimeKey(time);
      const value = Object.hasOwn(comMarks ?? {}, timeKey) ? comMarks?.[timeKey] : pendingMarks?.[timeKey];
      if (checkIsNil(value)) return;
      mergedMarks[timeKey] = value;
      if (checkIsArray(value)) tupleMarksCount++;
    });

    merged[src as CmAudioSrc] = mergedMarks;
    if (tupleMarksCount >= 3) isActive = true;
  });

  const maxCountByStrId = takeSlideMarkCountByStrId(merged);
  const countByStrId = { ...maxCountByStrId };
  addCmAudioMarkPlaceholdersToSlideMarkCounts(countByStrId, amp);

  return { isActive, countByStrId, maxCountByStrId };
};
