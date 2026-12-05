import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export interface ICmEditorComTabRpRuleEditorContentProps {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei: number;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  isTrack: boolean;
  showTracks: boolean;
  blocks: CmComRpPreviewBlock[];
  previewBlocks: CmComRpPreviewBlock[];
  hasBlockingErrors: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}
