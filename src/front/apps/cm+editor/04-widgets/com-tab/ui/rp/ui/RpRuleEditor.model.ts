import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export interface ICmEditorComTabRpRuleEditorProps {
  ccom: EditableCom;
  rulei: number;
  previewBlocks: CmComRpPreviewBlock[];
}
