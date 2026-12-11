import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement/preview';

export const makeCmEditorComTabBroadcastDiffSlideSegmentsById = (
  slides: CmBroadcastMonolineSlide[],
  originalSlides: CmBroadcastMonolineSlide[],
): Map<string, CmComRpPreviewSegment[]> => {
  const originalTextById = new Map(originalSlides.map(slide => [slide.id, slide.text]));
  const result = new Map<string, CmComRpPreviewSegment[]>();

  slides.forEach(({ id, text }) => {
    const originalText = originalTextById.get(id);
    if (originalText == null || originalText === text) return;

    result.set(id, makeCmComRpPreviewSegments(originalText, originalText, text));
  });

  return result;
};
