import { CmComTextReplacementRule } from 'shared/api';
import {
  CmComTextReplacementOptions,
  takeCmComTextReplacementInvalidSymbols,
} from 'shared/utils/cm/com/textReplacement';

export const takeCmEditorComTabRpRuleInvalidSymbols = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
) => {
  const invalidSymbols = takeCmComTextReplacementInvalidSymbols(rule[1], rule[0]);

  return {
    invalidSymbols,
    isError: !options.allowSymbols && invalidSymbols !== null,
    isVisible: invalidSymbols !== null || options.allowSymbols,
    isUnnecessary: options.allowSymbols && invalidSymbols === null,
  };
};
