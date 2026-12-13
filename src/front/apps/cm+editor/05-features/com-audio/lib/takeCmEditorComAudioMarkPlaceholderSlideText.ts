import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';

export const takeCmEditorComAudioMarkPlaceholderSlideText = (
  slides: CmBroadcastMonolineSlide[],
  strId: CmBroadcastMonolineSlideOrdStrId,
) => takeCmBroadcastMonolineSlideByStrId(slides, strId)?.text ?? null;
