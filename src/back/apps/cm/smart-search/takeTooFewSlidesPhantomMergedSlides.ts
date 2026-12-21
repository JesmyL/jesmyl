import { IExportableCom } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsCmBroadcastMonolineSlideSelector } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideSelector.utils';
import { mergeCmPhantomMonolineSlides } from 'shared/utils/cm/com/mergeCmPhantomMonolineSlides.utils';
import { takeCmPhantomMonolineSlides } from 'shared/utils/cm/com/takeCmPhantomMonolineSlides.utils';
import { objectValues } from 'shared/utils/object.utils';

export const takeTooFewSlidesPhantomMergedSlides = (
  comRow: IExportableCom,
  slides: CmBroadcastMonolineSlide[],
  outerBoundSlideIds?: Set<CmBroadcastMonolineSlideOrdStrId>,
) => {
  const selectors = objectValues(comRow.am ?? {}).flatMap(marks =>
    objectValues(marks).filter(checkIsCmBroadcastMonolineSlideSelector),
  );
  const { phantomSlides } = takeCmPhantomMonolineSlides(slides, selectors, outerBoundSlideIds);

  return mergeCmPhantomMonolineSlides(slides, phantomSlides);
};
