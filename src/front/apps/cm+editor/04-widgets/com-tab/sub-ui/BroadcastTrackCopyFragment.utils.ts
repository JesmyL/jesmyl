import { CmAudioTail } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement/preview';
import { CmEditorComTabBroadcastTrackCopyFragment } from './BroadcastTrackCopies.model';
import { takeCmEditorComTabBroadcastTrackChunkText } from './BroadcastTrackCopiesFallback.utils';

export const makeCmEditorComTabBroadcastTrackCopyFragment = (
  tail: CmAudioTail,
  slide: CmBroadcastMonolineSlide,
  rpText: string | nil,
  rawText: string | nil,
): CmEditorComTabBroadcastTrackCopyFragment[] => {
  const mainText = takeCmEditorComTabBroadcastTrackChunkText(slide);
  if (rpText == null || rpText === mainText) return [];

  return [
    {
      tail,
      rpText,
      rawText: rawText ?? rpText,
      segments: makeCmComRpPreviewSegments(mainText, mainText, rpText),
    },
  ];
};
