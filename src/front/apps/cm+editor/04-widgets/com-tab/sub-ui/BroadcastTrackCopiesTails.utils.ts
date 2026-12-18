import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { makeCmEditorComTabBroadcastTrackTextsByMainSlide } from './BroadcastTrackCopiesTexts.utils';

export const makeCmEditorComTabBroadcastTrackTextsByTail = (
  com: EditableCom,
  nameSpacei: number,
  mainSlides: CmBroadcastMonolineSlide[],
  originalExpandLines: CmBroadcastSlideLine[],
  tails: CmAudioTail[],
) => {
  const raw = makeCmEditorComTabBroadcastTrackTextsByMainSlide(
    mainSlides,
    com.makeExpandSlides([nameSpacei, 0], false, undefined, originalExpandLines, originalExpandLines),
  );

  return tails.map(tail => ({
    rp: makeCmEditorComTabBroadcastTrackTextsByMainSlide(
      mainSlides,
      com.makeExpandSlides(
        [nameSpacei, 0],
        false,
        undefined,
        com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.TrackSlides, tail }),
        originalExpandLines,
      ),
    ),
    raw,
  }));
};
