import { CmComTextReplacementRule } from 'shared/api';
import { checkCmComTextReplacementRuleLine } from './checkRuleLine';
import { CmComTextReplacementCheckOrder, CmComTextReplacementOptions } from './model';
import { makeCmComTextReplacementRuleLines } from './ruleLines';

export const hasCmComTextReplacementRuleNoChangeBlocks = (
  orders: CmComTextReplacementCheckOrder[],
  rules: CmComTextReplacementRule[],
  rulei: number,
  options: CmComTextReplacementOptions,
) =>
  makeCmComTextReplacementRuleLines(options).some(line =>
    checkCmComTextReplacementRuleLine(orders, rules, rulei, options, line, true),
  );
