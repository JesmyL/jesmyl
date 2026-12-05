import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';

export interface ICmEditorComTabRpRuleDiffPreviewProps {
  ccom: EditableCom;
  blocks: CmComRpPreviewBlock[];
  previewBlocks: CmComRpPreviewBlock[];
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  rulei: number;
  onChange: (rule: CmComTextReplacementRule) => void;
}
