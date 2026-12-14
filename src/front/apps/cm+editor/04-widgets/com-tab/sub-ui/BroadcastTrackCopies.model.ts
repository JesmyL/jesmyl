import { CmAudioTail } from 'shared/api';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export interface CmEditorComTabBroadcastTrackCopyFragment {
  tail: CmAudioTail;
  rpText: string;
  rawText: string;
  segments: CmComRpPreviewSegment[];
}

export type CmEditorComTabBroadcastTrackCopiesChunk = CmEditorComTabBroadcastTrackCopyFragment[];

export type CmEditorComTabBroadcastTrackCopiesByEndLine = PRecord<
  CmBroadcastMonolineSlideOrdStrId,
  CmEditorComTabBroadcastTrackCopiesChunk[]
>;
