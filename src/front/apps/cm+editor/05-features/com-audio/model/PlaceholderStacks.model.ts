import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export interface CmEditorComAudioMarkPlaceholderStackItem {
  strId: CmBroadcastMonolineSlideOrdStrId;
  isLost: boolean;
}

export type CmEditorComAudioMarkPlaceholderStacksDict = Record<
  CmBroadcastMonolineSlideOrdStrId,
  CmEditorComAudioMarkPlaceholderStackItem[]
>;
