import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';

export interface ICmEditorComTabBroadcastRpTextProps {
  text: string;
  segments: CmComRpPreviewSegment[] | nil;
  state: CmEditorComTabRpPreviewState;
}
