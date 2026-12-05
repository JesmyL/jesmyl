import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { checkCmEditorComTabRpRuleCanBeEnabled } from './enableRule';

export const checkCmEditorComTabRpRuleErrors = (
  ccom: EditableCom,
  rules: CmComTextReplacementRule[],
  rulei: number,
  options: CmComTextReplacementOptions | string,
  blocks: CmComRpPreviewBlock[],
) => {
  const parsed = typeof options === 'string' ? null : options;
  const hasAnyPreviewErrors = blocks.some(({ errors }) => errors.length > 0);
  const hasPreviewErrors = parsed
    ? blocks.some(({ ordw, errors }) => parsed.orderWids.has(ordw) && errors.length > 0)
    : false;

  return {
    hasPreviewErrors,
    hasAnyPreviewErrors,
    hasErrors: hasPreviewErrors || !checkCmEditorComTabRpRuleCanBeEnabled(ccom, rules, rulei),
  };
};
