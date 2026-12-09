import {
  CmAudioSrc,
  CmComAudioMarkEditPack,
  CmComAudioMarkPack,
  CmComAudioMarkPackTime,
  CmComAudioMarkSelector,
  CmComWid,
} from 'shared/api';
import { extractNumber } from 'shared/utils';
import { checkIsArray } from 'shared/utils/checkIs';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { objectKeys } from 'shared/utils/object.utils';

export const takeCmEditorTabComAudioMarksMarkedCounts = (
  marks: CmComAudioMarkPack | nil,
  pending: CmComAudioMarkEditPack[CmComWid] | nil,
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
    const mergedMarks: Record<CmComAudioMarkPackTime, CmComAudioMarkSelector> = {};
    let tupleMarksCount = 0;

    times.forEach(time => {
      const selector = Object.hasOwn(comMarks ?? {}, time) ? comMarks?.[time] : pendingMarks?.[time];
      if (selector == null) return;
      mergedMarks[time] = selector;
      if (checkIsArray(selector)) tupleMarksCount++;
    });

    merged[src as CmAudioSrc] = mergedMarks;
    if (tupleMarksCount >= 3) isActive = true;
  });

  return { isActive, countByStrId: takeSlideMarkCountByStrId(merged) };
};
