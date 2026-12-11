import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';

export const takeCmEditorTabComAudioMarksOtherNameSpaceiIndex = (
  slidesByNl: CmBroadcastMonolineSlide[][],
  nameSpacei: number,
  selStrId: CmBroadcastMonolineSlideOrdStrId,
  ns: number | nil,
) => {
  if (checkIsNotNil(ns) && ns !== nameSpacei) return ns;

  return slidesByNl.findIndex(
    (slides, nli) => nameSpacei !== nli && checkIsNotNil(takeCmBroadcastMonolineSlideByStrId(slides, selStrId)),
  );
};
