import { CmComTextReplacementRule } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import {
  hasCmComTextReplacementRuleNoChangeBlocks,
  parseCmComTextReplacementOptions,
  resolveCmComTextReplacementCheckScope,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';
import { takeSmartSearchRpOptions } from './takeRuleOptions';

const enableRule = (rule: CmComTextReplacementRule): CmComTextReplacementRule => [
  rule[0],
  rule[1],
  serializeCmComTextReplacementOptions({ ...parseCmComTextReplacementOptions(rule[2]), disabled: false }),
];

export const hasCmComRpRuleNoChanges = (com: CmCom, rules: CmComTextReplacementRule[], rulei: number) => {
  const options = takeSmartSearchRpOptions(rules[rulei]);
  if (!options || !options.orderWids.size) return false;

  const checkRules = options.disabled ? rules.map((rule, i) => (i === rulei ? enableRule(rule) : rule)) : rules;

  const scope = resolveCmComTextReplacementCheckScope(options.scope);

  return hasCmComTextReplacementRuleNoChangeBlocks(com.orders ?? [], checkRules, rulei, options.orderWids, scope);
};
