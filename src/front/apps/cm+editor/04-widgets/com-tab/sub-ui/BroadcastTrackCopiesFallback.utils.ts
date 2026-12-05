import { makeRegExp } from 'regexpert';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';

export const takeCmEditorComTabBroadcastTrackChunkText = (slide: CmBroadcastMonolineSlide) => slide.lines.join('\n');

export const takeCmEditorComTabBroadcastCommonWordsCount = (a: string, b: string) => {
  const aWords = new Set(a.split(makeRegExp('/\\s+/')).map(makeSymbolFreeUpperCaseSlavicText));
  const bWords = new Set(b.split(makeRegExp('/\\s+/')).map(makeSymbolFreeUpperCaseSlavicText));
  let count = 0;
  aWords.forEach(word => {
    if (bWords.has(word)) count++;
  });

  return count;
};

export const makeCmEditorComTabBroadcastFallbackTrackTexts = (
  mainSlides: CmBroadcastMonolineSlide[],
  trackSlides: CmBroadcastMonolineSlide[],
  matchedMainSlides: Set<CmBroadcastMonolineSlide>,
) => {
  const unmatchedMainSlides = mainSlides.filter(slide => !matchedMainSlides.has(slide));
  const pairs = unmatchedMainSlides.flatMap(mainSlide =>
    trackSlides.flatMap(trackSlide => {
      const score = takeCmEditorComTabBroadcastCommonWordsCount(
        takeCmEditorComTabBroadcastTrackChunkText(mainSlide),
        takeCmEditorComTabBroadcastTrackChunkText(trackSlide),
      );

      return score
        ? [{ mainSlide, trackSlide, score, distance: Math.abs(mainSlide.fromLinei - trackSlide.fromLinei) }]
        : [];
    }),
  );

  pairs.sort((a, b) => b.score - a.score || a.distance - b.distance);

  const texts = new Map<CmBroadcastMonolineSlide, string>();
  const usedTracks = new Set<CmBroadcastMonolineSlide>();

  pairs.forEach(({ mainSlide, trackSlide }) => {
    if (texts.has(mainSlide) || usedTracks.has(trackSlide)) return;

    texts.set(mainSlide, takeCmEditorComTabBroadcastTrackChunkText(trackSlide));
    usedTracks.add(trackSlide);
  });

  return texts;
};
