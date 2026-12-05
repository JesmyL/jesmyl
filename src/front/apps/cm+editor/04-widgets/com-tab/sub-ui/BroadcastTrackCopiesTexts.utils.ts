import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import {
  makeCmEditorComTabBroadcastFallbackTrackTexts,
  takeCmEditorComTabBroadcastCommonWordsCount,
  takeCmEditorComTabBroadcastTrackChunkText,
} from './BroadcastTrackCopiesFallback.utils';

export const makeCmEditorComTabBroadcastTrackTextsByMainSlide = (
  mainSlides: CmBroadcastMonolineSlide[],
  trackSlides: CmBroadcastMonolineSlide[],
) => {
  const mainSlideById = new Map(mainSlides.map(slide => [slide.id, slide]));
  const acceptedTracks = new Set<CmBroadcastMonolineSlide>();
  const texts = new Map<CmBroadcastMonolineSlide, string>();

  trackSlides.forEach(trackSlide => {
    const mainSlide = mainSlideById.get(trackSlide.id);
    if (!mainSlide) return;

    const mainText = takeCmEditorComTabBroadcastTrackChunkText(mainSlide);
    const trackText = takeCmEditorComTabBroadcastTrackChunkText(trackSlide);

    if ((mainText || trackText) && !takeCmEditorComTabBroadcastCommonWordsCount(mainText, trackText)) return;

    texts.set(mainSlide, trackText);
    acceptedTracks.add(trackSlide);
  });

  makeCmEditorComTabBroadcastFallbackTrackTexts(
    mainSlides,
    trackSlides.filter(trackSlide => !acceptedTracks.has(trackSlide)),
    new Set(texts.keys()),
  ).forEach((text, slide) => texts.set(slide, text));

  return texts;
};
