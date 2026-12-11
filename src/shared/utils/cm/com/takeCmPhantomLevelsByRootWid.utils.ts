import { CmComAudioMarkSelector, CmComNewlinerRepeati, CmComNewlinerRepeatiZero } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { checkIsCmBroadcastMonolineSlideSelector } from './checkIsCmBroadcastMonolineSlideSelector.utils';
import { takeCmOrderFamilyRootWid } from './takeCmOrderFamilyRootWid.utils';

export const takeCmPhantomLevelsByRootWid = (
  slides: CmBroadcastMonolineSlide[],
  selectors: (CmComAudioMarkSelector | nil)[] | nil,
  boundIds: Set<CmBroadcastMonolineSlideOrdStrId>,
  outerBoundIds?: Set<CmBroadcastMonolineSlideOrdStrId>,
) => {
  const levelsByRoot = new Map<number, Set<CmComNewlinerRepeati>>();

  selectors?.forEach(selector => {
    if (!checkIsCmBroadcastMonolineSlideSelector(selector)) return;

    const strId = convertCmBroadcastMonolineSlideOrdLineId(selector);
    if (outerBoundIds?.has(strId)) return;

    const repeati = selector[2] ?? CmComNewlinerRepeatiZero;
    if (!repeati || boundIds.has(strId)) return;

    const samei = selector[3];
    const target = slides.find(
      slide => slide.ord.wid === selector[0] && slide.linei === selector[1] && slide.samei === (samei ?? 0),
    );
    if (!target) return;

    const rootWid = takeCmOrderFamilyRootWid(target.ord);
    const levels = levelsByRoot.get(rootWid);
    if (levels) levels.add(repeati);
    else levelsByRoot.set(rootWid, new Set([repeati]));
  });

  return levelsByRoot;
};
