import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export interface ICmEditorComTabRpCleanToastEffectArgs {
  rulei: number;
  rule: CmComTextReplacementRule | und;
  options: CmComTextReplacementOptions | string;
  hasErrors: boolean;
  isError: boolean;
  isLoading: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}
