import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export const isCmBroadcastMonolineSlideHasStrId = (
  slide: CmBroadcastMonolineSlide,
  strId: CmBroadcastMonolineSlideOrdStrId,
) => slide.id === strId || slide.ids.has(strId);

export const takeCmBroadcastMonolineSlideByStrId = (
  slides: CmBroadcastMonolineSlide[] | nil,
  strId: CmBroadcastMonolineSlideOrdStrId,
) => slides?.find(slide => slide.id === strId) ?? slides?.find(slide => slide.ids.has(strId)) ?? null;

export const takeCmBroadcastMonolineSlideBoundIds = (slides: CmBroadcastMonolineSlide[] | nil) => {
  const boundIds = new Set<CmBroadcastMonolineSlideOrdStrId>();

  slides?.forEach(slide => {
    boundIds.add(slide.id);
    slide.ids.forEach(id => boundIds.add(id));
  });

  return boundIds;
};
