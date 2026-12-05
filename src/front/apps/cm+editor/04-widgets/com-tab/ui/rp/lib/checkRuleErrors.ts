import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import {
  hasCmComTextReplacementRuleEmptyOrders,
  hasCmComTextReplacementRuleNoChangeBlocks,
  hasCmComTextReplacementRuleStaleTails,
  hasCmComTextReplacementRuleTrackOnlyEmptyTails,
  hasCmComTextReplacementRuleUnknownTails,
  parseCmComTextReplacementOptions,
  parseCmComTextReplacementRegExp,
} from 'shared/utils/cm/com/textReplacement';
import {
  isCmEditorComTabRpTrackOnlyScope,
  makeCmEditorComTabRpReplacedRule,
  makeCmEditorComTabRpRuleWithOptions,
} from './rules';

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
  if (hasCmComTextReplacementRuleTrackOnlyEmptyTails(options)) return true;
  if (hasCmComTextReplacementRuleStaleTails(options)) return true;
  if (!parseCmComTextReplacementRegExp(rule[0])) return true;
  if (hasCmComTextReplacementRuleUnknownTails(options, new Set(ccom.audio ?? []))) return true;

  const checkRules = options.disabled
    ? makeCmEditorComTabRpReplacedRule(rules, rulei, makeCmEditorComTabRpRuleWithOptions(rule, { disabled: false }))
    : rules;

  const scope = isCmEditorComTabRpTrackOnlyScope(options.scope)
    ? CmComTextReplacementScope.TrackSlides
    : CmComTextReplacementScope.SimpleText;

  return hasCmComTextReplacementRuleNoChangeBlocks(ccom.orders ?? [], checkRules, rulei, options.orderWids, scope);
};
