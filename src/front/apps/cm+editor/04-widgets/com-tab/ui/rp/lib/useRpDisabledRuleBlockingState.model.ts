import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

export interface ICmEditorComTabRpCleanToastArgs {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei: number;
  rule: CmComTextReplacementRule | und;
  options: CmComTextReplacementOptions | string;
  blocks: CmComRpPreviewBlock[];
  isError: boolean;
  isLoading: boolean;
  onChange: (rule: CmComTextReplacementRule) => void;
}
