import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import {
  CmEditorComTabBroadcastTrackCopiesByEndLine,
  CmEditorComTabBroadcastTrackCopyFragment,
} from './BroadcastTrackCopies.model';
import { takeCmEditorComTabBroadcastEndLinesBySlide } from './BroadcastTrackCopiesEndLine.utils';
import { makeCmEditorComTabBroadcastTrackTextsByTail } from './BroadcastTrackCopiesTails.utils';
import { makeCmEditorComTabBroadcastTrackCopyFragment } from './BroadcastTrackCopyFragment.utils';

export const makeCmEditorComTabBroadcastLineTrackCopies = (
  com: EditableCom,
  nameSpacei: number,
  tails: CmAudioTail[],
): CmEditorComTabBroadcastTrackCopiesByEndLine => {
  const expandLines = com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.SimpleText, tail: null });
  const originalExpandLines = com.makeExpandLines(undefined);
  const mainSlides = com.makeExpandSlides([nameSpacei, 0], false, undefined, expandLines, originalExpandLines);
  const textsByTail = makeCmEditorComTabBroadcastTrackTextsByTail(
    com,
    nameSpacei,
    mainSlides,
    originalExpandLines,
    tails,
  );
  const endLines = takeCmEditorComTabBroadcastEndLinesBySlide(expandLines, mainSlides);
  const byEndLine: CmEditorComTabBroadcastTrackCopiesByEndLine = {};

  mainSlides.forEach(slide => {
    const endLine = endLines.get(slide);
    if (!endLine) return;

    const fragments: CmEditorComTabBroadcastTrackCopyFragment[] = tails.flatMap((tail, taili) =>
      makeCmEditorComTabBroadcastTrackCopyFragment(
        tail,
        slide,
        textsByTail[taili].rp.get(slide),
        textsByTail[taili].raw.get(slide),
      ),
    );
    const key = makeCmBroadcastMonolineSlideOrdLineStrId(endLine.ord.wid, endLine.linei, endLine.repeati, null);

    (byEndLine[key] ??= []).push(fragments);
  });

  return byEndLine;
};
