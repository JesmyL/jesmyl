import { CmComTextReplacementRule } from 'shared/api';
import { CmComTextReplacementOptions } from './model';
import { takeCmComTextReplacementInvalidSymbols } from './takeInvalidSymbols';

export const hasCmComTextReplacementRuleInvalidSymbols = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions,
) => !options.allowSymbols && takeCmComTextReplacementInvalidSymbols(rule[1], rule[0]) !== null;
