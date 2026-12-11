import { CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { itNumSort } from 'shared/utils';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { makeCmPhantomMonolineSlide } from './makeCmPhantomMonolineSlide.utils';
import { takeCmBroadcastMonolineSlideBoundIds } from './takeCmBroadcastMonolineSlideByStrId.utils';
import { takeCmPhantomFamilyLineSlides } from './takeCmPhantomFamilyLineSlides.utils';
import { takeCmPhantomLevelsByRootWid } from './takeCmPhantomLevelsByRootWid.utils';

// Фантомный слайд определяется по слайду-цели с теми же ordw, linei и samei — отличается только значением repeati; фантомная семья появляется за целевой семьёй, уровни по возрастанию repeati

export const takeCmPhantomMonolineSlides = (
  slides: CmBroadcastMonolineSlide[],
  selectors: (CmComAudioMarkSelector | nil)[] | nil,
  outerBoundIds?: Set<CmBroadcastMonolineSlideOrdStrId>,
) => {
  const boundIds = takeCmBroadcastMonolineSlideBoundIds(slides);
  const phantomSlides: CmBroadcastMonolineSlide[] = [];
  const phantomIds = new Set<CmBroadcastMonolineSlideOrdStrId>();

  takeCmPhantomLevelsByRootWid(slides, selectors, boundIds, outerBoundIds).forEach((levels, rootWid) => {
    const lineSlides = takeCmPhantomFamilyLineSlides(slides, rootWid);

    [...levels].sort(itNumSort).forEach(repeati => {
      lineSlides.forEach(source => {
        const id = makeCmBroadcastMonolineSlideOrdLineStrId(source.ord.wid, source.linei, repeati, source.samei);
        if (boundIds.has(id) || outerBoundIds?.has(id)) return;

        const base =
          slides.find(
            slide =>
              slide.ord.wid === source.ord.wid &&
              slide.linei === source.linei &&
              slide.samei === source.samei &&
              !slide.repeati,
          ) ?? source;

        phantomIds.add(id);
        phantomSlides.push(makeCmPhantomMonolineSlide(source, base, repeati));
      });
    });
  });

  return { phantomSlides, phantomIds };
};
