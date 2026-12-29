import { CmComTextReplacementValidationPatterns } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { takeCmComTextReplacementNamedGroups } from './parseNamedGroups';
import { takeCmComTextReplacementInvalidSymbols } from './takeInvalidSymbols';

export const hasCmComTextReplacementRuleInvalidSymbols = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
  patterns: CmComTextReplacementValidationPatterns,
) =>
  !options.allowSymbols &&
  takeCmComTextReplacementInvalidSymbols(
    rule[1],
    rule[0],
    patterns,
    takeCmComTextReplacementNamedGroups(options.namedGroups),
  ) !== null;
