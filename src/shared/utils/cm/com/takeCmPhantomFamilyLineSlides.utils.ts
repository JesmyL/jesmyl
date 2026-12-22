import { CmComNewlinerRepeatiZero } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { takeCmOrderFamilyRootWid } from './takeCmOrderFamilyRootWid.utils';

export const takeCmPhantomFamilyLineSlides = (slides: CmBroadcastMonolineSlide[], rootWid: number) => {
  const lineSlides = new Map<string, CmBroadcastMonolineSlide>();

  slides.forEach(slide => {
    if (takeCmOrderFamilyRootWid(slide.ord) !== rootWid) return;

    const key = `${slide.ord.wid}:${slide.linei}:${slide.wordi}`;
    const existing = lineSlides.get(key);
    if (!existing || (slide.repeati === CmComNewlinerRepeatiZero && existing.repeati !== CmComNewlinerRepeatiZero))
      lineSlides.set(key, slide);
  });

  return lineSlides;
};
