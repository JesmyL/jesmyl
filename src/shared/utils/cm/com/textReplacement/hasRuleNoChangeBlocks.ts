import { CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { applyCmComTextReplacementRules } from './applyRules';
import { applyRpRulesToLines } from './applyRulesToLines';
import { CmComTextReplacementCheckOrder } from './hasRuleChanges';
import { makeCmComTextReplacementContextRules } from './makeContextRules';
import { CmComTextReplacementParsedRule } from './model';

const checkContextNoChanges = (
  orders: CmComTextReplacementCheckOrder[],
  orderWids: Set<CmComOrderWid>,
  priorRules: CmComTextReplacementParsedRule[],
  currentRules: CmComTextReplacementParsedRule[],
  isTrack: boolean,
) =>
  orders.some(ord => {
    if (!ord.isVisible || !ord.text || !orderWids.has(ord.wid)) return false;

    const apply = (text: string, rules: CmComTextReplacementParsedRule[]) =>
      isTrack ? applyCmComTextReplacementRules(text, ord.wid, rules) : applyRpRulesToLines(text, ord.wid, rules);
    const before = apply(ord.text, priorRules);

    return apply(before, currentRules) === before;
  });

export const hasCmComTextReplacementRuleNoChangeBlocks = (
  orders: CmComTextReplacementCheckOrder[],
  rules: CmComTextReplacementRule[],
  rulei: number,
  orderWids: Set<CmComOrderWid>,
  scope: CmComTextReplacementScope | 3,
) => {
  const scopes =
    scope === (CmComTextReplacementScope.SimpleText | CmComTextReplacementScope.TrackSlides)
      ? [CmComTextReplacementScope.SimpleText, CmComTextReplacementScope.TrackSlides]
      : [scope];

  return scopes.some(contextScope => {
    const isTrack = !!(contextScope & CmComTextReplacementScope.TrackSlides);
    const priorRules = makeCmComTextReplacementContextRules(rules.slice(0, rulei), contextScope, null);
    const currentRules = makeCmComTextReplacementContextRules([rules[rulei]], contextScope, null);

    return checkContextNoChanges(orders, orderWids, priorRules, currentRules, isTrack);
  });
};
