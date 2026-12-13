import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmPhantomBaseSlide } from 'shared/utils/cm/com/takeCmPhantomBaseSlide.utils';

export const takeCmIsPhantomRepeatSlideSelector = (
  nameSpaceSlides: CmBroadcastMonolineSlide[][],
  nameSpacei: number,
  selector: CmBroadcastMonolineSlideSelectorId,
) => {
  if (!(selector[2] ?? 0)) return false;

  const strId = convertCmBroadcastMonolineSlideOrdLineId(selector);
  if (nameSpaceSlides.some(list => list.some(slide => slide.id === strId))) return false;

  return checkIsNotNil(takeCmPhantomBaseSlide(nameSpaceSlides[nameSpacei] ?? [], selector));
};
