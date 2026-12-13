import { CmComOrderWidNever } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmOrderFamilyRootWid } from './takeCmOrderFamilyRootWid.utils';

const isGroupedSlide = (slide: CmBroadcastMonolineSlide) =>
  slide.ord.wid !== CmComOrderWidNever && slide.ord.texti != null;

const takeGroupKey = (slide: CmBroadcastMonolineSlide) => `${takeCmOrderFamilyRootWid(slide.ord)}:${slide.repeati}`;

export const takeTimemarkGroupMarkStateSets = (
  slides: CmBroadcastMonolineSlide[],
  countByStrId: Record<CmBroadcastMonolineSlideOrdStrId, number>,
  maxCountByStrId: Record<CmBroadcastMonolineSlideOrdStrId, number> = countByStrId,
) => {
  const maxByGroup = new Map<string, number>();

  slides.forEach(slide => {
    if (!isGroupedSlide(slide)) return;
    const count = maxCountByStrId[slide.id] ?? 0;
    const key = takeGroupKey(slide);
    if (count > (maxByGroup.get(key) ?? 0)) maxByGroup.set(key, count);
  });

  const deficientIds = new Set<CmBroadcastMonolineSlideOrdStrId>();
  const completeIds = new Set<CmBroadcastMonolineSlideOrdStrId>();
  const deficientGroupKeys = new Set<string>();

  slides.forEach(slide => {
    if (!isGroupedSlide(slide)) return;
    const key = takeGroupKey(slide);
    if ((countByStrId[slide.id] ?? 0) < (maxByGroup.get(key) ?? 0)) {
      deficientIds.add(slide.id);
      deficientGroupKeys.add(key);
    }
  });

  slides.forEach(slide => {
    if (!isGroupedSlide(slide)) return;
    const key = takeGroupKey(slide);
    if (deficientGroupKeys.has(key) && (countByStrId[slide.id] ?? 0) === (maxByGroup.get(key) ?? 0))
      completeIds.add(slide.id);
  });

  return { deficientIds, completeIds };
};
