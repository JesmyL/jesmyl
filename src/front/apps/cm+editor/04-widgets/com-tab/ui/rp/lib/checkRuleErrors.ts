import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import {
  hasCmComTextReplacementRuleEmptyOrders,
  hasCmComTextReplacementRuleInvalidSymbols,
  hasCmComTextReplacementRuleNoChangeBlocks,
  hasCmComTextReplacementRuleNoLines,
  hasCmComTextReplacementRuleUnknownTails,
  parseCmComTextReplacementOptions,
  parseCmComTextReplacementRegExp,
} from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpReplacedRule, makeCmEditorComTabRpRuleWithOptions } from './rules';

export const checkCmEditorComTabRpRuleHasErrors = (
  ccom: EditableCom,
  rules: CmComTextReplacementRule[],
  rulei: number,
) => {
  const rule = rules[rulei];
  if (!rule) return true;
  let options: ReturnType<typeof parseCmComTextReplacementOptions>;
  try {
    options = parseCmComTextReplacementOptions(rule[2]);
  } catch {
    return true;
  }
  if (hasCmComTextReplacementRuleEmptyOrders(options)) return true;
  if (hasCmComTextReplacementRuleNoLines(options)) return true;
  if (!parseCmComTextReplacementRegExp(rule[0])) return true;
  if (hasCmComTextReplacementRuleUnknownTails(options, new Set(ccom.audio ?? []))) return true;
  if (hasCmComTextReplacementRuleInvalidSymbols(rule, options)) return true;

  const checkRules = options.disabled
    ? makeCmEditorComTabRpReplacedRule(rules, rulei, makeCmEditorComTabRpRuleWithOptions(rule, { disabled: false }))
    : rules;

  return hasCmComTextReplacementRuleNoChangeBlocks(ccom.orders ?? [], checkRules, rulei, options);
};
