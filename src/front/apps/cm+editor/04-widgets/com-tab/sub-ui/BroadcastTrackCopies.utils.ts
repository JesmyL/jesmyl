import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import {
  CmEditorComTabBroadcastTrackCopiesByEndLine,
  CmEditorComTabBroadcastTrackCopyFragment,
} from './BroadcastTrackCopies.model';
import { takeCmEditorComTabBroadcastEndLinesBySlide } from './BroadcastTrackCopiesEndLine.utils';
import { takeCmEditorComTabBroadcastTrackChunkText } from './BroadcastTrackCopiesFallback.utils';
import { makeCmEditorComTabBroadcastTrackTextsByMainSlide } from './BroadcastTrackCopiesTexts.utils';

// Копии показывают, как каждый трек интерпретирует каждый чанк слайда
export const makeCmEditorComTabBroadcastLineTrackCopies = (
  com: EditableCom,
  nameSpacei: number,
  tails: CmAudioTail[],
): CmEditorComTabBroadcastTrackCopiesByEndLine => {
  const expandLines = com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.SimpleText, tail: null });
  const originalExpandLines = com.makeExpandLines(undefined);
  const mainSlides = com.makeExpandSlides([nameSpacei], false, undefined, expandLines, originalExpandLines);
  const textsByTail = tails.map(tail =>
    makeCmEditorComTabBroadcastTrackTextsByMainSlide(
      mainSlides,
      com.makeExpandSlides(
        [nameSpacei],
        false,
        undefined,
        com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.TrackSlides, tail }),
        originalExpandLines,
      ),
    ),
  );
  const endLines = takeCmEditorComTabBroadcastEndLinesBySlide(expandLines, mainSlides);
  const byEndLine: CmEditorComTabBroadcastTrackCopiesByEndLine = {};

  mainSlides.forEach(slide => {
    const endLine = endLines.get(slide);
    if (!endLine) return;

    const mainText = takeCmEditorComTabBroadcastTrackChunkText(slide);
    const fragments: CmEditorComTabBroadcastTrackCopyFragment[] = tails.flatMap((tail, taili) => {
      const trackText = textsByTail[taili].get(slide);

      return trackText === undefined || trackText === mainText ? [] : [{ tail, text: trackText }];
    });
    const key = makeCmBroadcastMonolineSlideOrdLineStrId(endLine.ord.wid, endLine.linei, endLine.repeati, null);

    (byEndLine[key] ??= []).push(fragments);
  });

  return byEndLine;
};
