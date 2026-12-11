import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';

export interface ICmEditorComTabTextBlockTrackPreviewProps {
  ccom: EditableCom;
  texti: number;
  blocks: CmComRpPreviewBlock[];
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
}
