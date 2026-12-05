import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import {
  hasCmComTextReplacementRuleChanges,
  hasCmComTextReplacementRuleDForcing,
  parseCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';

export const checkCmComRpRuleDForcing = (
  com: CmCom,
  rules: CmComTextReplacementRule[],
  rulei: number,
  knownTails: Set<CmAudioTail>,
  isCulprit: boolean,
) => {
  if (isCulprit) return true;

  const options = parseCmComTextReplacementOptions(rules[rulei][2]);
  if (options.disabled) return false;

  const hasNoChanges =
    !!options.orderWids.size &&
    !hasCmComTextReplacementRuleChanges(com.orders ?? [], rules, rulei, options.orderWids, options.scope);

  return hasCmComTextReplacementRuleDForcing(options, knownTails, hasNoChanges);
};
