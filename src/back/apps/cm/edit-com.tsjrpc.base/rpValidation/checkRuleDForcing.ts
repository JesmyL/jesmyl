import { CmAudioTail, CmComTextReplacementRule } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import {
  hasCmComTextReplacementRuleChanges,
  hasCmComTextReplacementRuleDForcing,
  hasCmComTextReplacementRuleInvalidSymbols,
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

  const hasNoChanges = !hasCmComTextReplacementRuleChanges(com.orders ?? [], rules, rulei, options);
  const hasInvalidSymbols = hasCmComTextReplacementRuleInvalidSymbols(rules[rulei], options);

  return hasCmComTextReplacementRuleDForcing(options, knownTails, hasNoChanges, hasInvalidSymbols);
};
