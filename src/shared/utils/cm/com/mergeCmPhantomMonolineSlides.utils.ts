import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { takeCmOrderFamilyRootWid } from './takeCmOrderFamilyRootWid.utils';

export const mergeCmPhantomMonolineSlides = (
  slides: CmBroadcastMonolineSlide[],
  phantomSlides: CmBroadcastMonolineSlide[],
) => {
  if (!phantomSlides.length) return slides;

  return slides.flatMap((slide, slidei) => {
    const rootWid = takeCmOrderFamilyRootWid(slide.ord);
    const isFamilyEnd = !slides.slice(slidei + 1).some(next => takeCmOrderFamilyRootWid(next.ord) === rootWid);

    if (!isFamilyEnd) return [slide];

    return [slide, ...phantomSlides.filter(phantom => takeCmOrderFamilyRootWid(phantom.ord) === rootWid)];
  });
};
