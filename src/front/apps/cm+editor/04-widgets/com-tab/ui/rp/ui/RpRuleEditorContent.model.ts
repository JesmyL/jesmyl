import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpLine } from '../lib/option.model';

export interface ICmEditorComTabRpRuleEditorContentProps {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei: number;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  line: CmEditorComTabRpLine;
  onSelectTail: (tail: CmAudioTail | nil) => void;
  blocks: CmComRpPreviewBlock[];
  previewBlocks: CmComRpPreviewBlock[];
  hasBlockingErrors: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}
