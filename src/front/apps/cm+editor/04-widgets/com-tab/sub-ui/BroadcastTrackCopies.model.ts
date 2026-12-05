import { CmAudioTail } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export interface CmEditorComTabBroadcastTrackCopyFragment {
  tail: CmAudioTail;
  text: string;
}

export type CmEditorComTabBroadcastTrackCopiesChunk = CmEditorComTabBroadcastTrackCopyFragment[];

export type CmEditorComTabBroadcastTrackCopiesByEndLine = PRecord<
  CmBroadcastMonolineSlideOrdStrId,
  CmEditorComTabBroadcastTrackCopiesChunk[]
>;
