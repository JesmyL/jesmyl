import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export interface ICmEditorComTabRpBottomButtonsProps {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei: number;
  rule: CmComTextReplacementRule;
  options: CmComTextReplacementOptions;
  hasBlockingErrors: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}
