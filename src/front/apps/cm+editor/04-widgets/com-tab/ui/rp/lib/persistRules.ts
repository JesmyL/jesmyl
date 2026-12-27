import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import {
  hasCmComTextReplacementRuleChanges,
  hasCmComTextReplacementRuleDForcing,
  hasCmComTextReplacementRuleInvalidSymbols,
  parseCmComTextReplacementOptions,
  parseCmComTextReplacementRegExp,
} from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpRuleWithOptions } from './rules';

const forceDisabled = (rule: CmComTextReplacementRule, shouldForce: boolean) => {
  if (!shouldForce) return rule;

  return makeCmEditorComTabRpRuleWithOptions(rule, { disabled: true });
};

const checkDForcing = (ccom: EditableCom, rules: CmComTextReplacementRule[], rulei: number) => {
  const rule = rules[rulei];
  if (!rule) return false;

  let options: ReturnType<typeof parseCmComTextReplacementOptions>;
  try {
    options = parseCmComTextReplacementOptions(rule[2]);
  } catch {
    return false;
  }

  if (options.disabled || !parseCmComTextReplacementRegExp(rule[0])) return false;

  const hasNoChanges = !hasCmComTextReplacementRuleChanges(ccom.orders ?? [], rules, rulei, options);
  const hasInvalidSymbols = hasCmComTextReplacementRuleInvalidSymbols(rule, options);

  return hasCmComTextReplacementRuleDForcing(options, new Set(ccom.audio ?? []), hasNoChanges, hasInvalidSymbols);
};

export const makeCmEditorComTabRpRulesWithDisabledErrors = (ccom: EditableCom, rules: CmComTextReplacementRule[]) =>
  rules.map((rule, rulei) => forceDisabled(rule, checkDForcing(ccom, rules, rulei)));
