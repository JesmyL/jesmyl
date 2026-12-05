import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { checkCmEditorComTabRpRuleHasErrors } from './checkRuleErrors';
import { makeCmEditorComTabRpReplacedRule, makeCmEditorComTabRpRuleWithOptions } from './rules';

export const checkCmEditorComTabRpRuleCanBeEnabled = (
  ccom: EditableCom,
  rules: CmComTextReplacementRule[],
  rulei: number,
) => {
  const rule = rules[rulei];
  if (!rule) return false;

  const enabledRule = makeCmEditorComTabRpRuleWithOptions(rule, { disabled: false });
  const enabledRules = makeCmEditorComTabRpReplacedRule(rules, rulei, enabledRule);

  return !checkCmEditorComTabRpRuleHasErrors(ccom, enabledRules, rulei);
};
