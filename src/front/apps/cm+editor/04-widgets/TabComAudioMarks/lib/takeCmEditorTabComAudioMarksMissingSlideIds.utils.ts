import {
  CmComAudioMarkEditPack,
  CmComAudioMarkPack,
  CmComAudioMarkPlaceholders,
  CmComWid,
} from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';
import { takeCmEditorTabComAudioMarksMarkedCounts } from './takeCmEditorTabComAudioMarksMarkedCounts.utils';

export const takeCmEditorTabComAudioMarksMissingSlideIds = (
  marks: CmComAudioMarkPack | nil,
  pending: CmComAudioMarkEditPack[CmComWid] | nil,
  slides: CmBroadcastMonolineSlide[],
  amp?: CmComAudioMarkPlaceholders | nil,
) => {
  const { isActive, countByStrId, maxCountByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(marks, pending, amp);

  if (!isActive)
    return {
      missingSlideIds: new Set<CmBroadcastMonolineSlideOrdStrId>(),
      completeSlideIds: new Set<CmBroadcastMonolineSlideOrdStrId>(),
    };

  const { deficientIds, completeIds } = takeTimemarkGroupMarkStateSets(slides, countByStrId, maxCountByStrId);

  return { missingSlideIds: deficientIds, completeSlideIds: completeIds };
};
