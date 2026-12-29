import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { takeCmEditorRpValidationConfig } from '$cm+editor/shared/api/rpValidationConfig';
import { CmComTextReplacementRule } from 'shared/api';
import {
  hasCmComTextReplacementRuleChanges,
  hasCmComTextReplacementRuleDForcing,
  hasCmComTextReplacementRuleInvalidSymbols,
  hasCmComTextReplacementRuleNamedGroupsError,
  parseCmComTextReplacementOptions,
  parseCmComTextReplacementRegExp,
  takeCmComTextReplacementRuleUnusedNamedGroups,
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
  const config = takeCmEditorRpValidationConfig();
  const hasInvalidSymbols = config ? hasCmComTextReplacementRuleInvalidSymbols(rule, options, config) : false;
  const hasNamedGroupsError = hasCmComTextReplacementRuleNamedGroupsError(rule, options);
  const hasUnusedNamedGroups = takeCmComTextReplacementRuleUnusedNamedGroups(rule, options).length > 0;
  return hasCmComTextReplacementRuleDForcing(
    options,
    new Set(ccom.audio ?? []),
    hasNoChanges,
    hasInvalidSymbols,
    hasNamedGroupsError,
    hasUnusedNamedGroups,
  );
};

export const makeCmEditorComTabRpRulesWithDisabledErrors = (ccom: EditableCom, rules: CmComTextReplacementRule[]) =>
  rules.map((rule, rulei) => forceDisabled(rule, checkDForcing(ccom, rules, rulei)));
