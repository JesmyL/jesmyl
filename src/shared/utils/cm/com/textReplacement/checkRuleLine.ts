import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { applyCmComTextReplacementRules } from './applyRules';
import { applyRpRulesToLines } from './applyRulesToLines';
import { makeCmComTextReplacementContextRules } from './makeContextRules';
import {
  CmComTextReplacementCheckOrder,
  CmComTextReplacementOptions,
  CmComTextReplacementParsedRule,
  CmComTextReplacementRuleLine,
} from './model';

export const checkCmComTextReplacementRuleLine = (
  orders: CmComTextReplacementCheckOrder[],
  rules: CmComTextReplacementRule[],
  rulei: number,
  options: CmComTextReplacementOptions,
  line: CmComTextReplacementRuleLine,
  isNoChanges: boolean,
) => {
  const priorRules = makeCmComTextReplacementContextRules(rules.slice(0, rulei), line.scope, line.tail);
  const currentRules = makeCmComTextReplacementContextRules([rules[rulei]], line.scope, line.tail);
  const isTrack = !!(line.scope & CmComTextReplacementScope.TrackSlides);

  return orders.some(ord => {
    if (!ord.isVisible || !ord.text || !options.orderWids.has(ord.wid)) return false;

    const apply = (text: string, rules: CmComTextReplacementParsedRule[]) =>
      isTrack ? applyCmComTextReplacementRules(text, ord.wid, rules) : applyRpRulesToLines(text, ord.wid, rules);
    const before = apply(ord.text, priorRules);

    return (apply(before, currentRules) === before) === isNoChanges;
  });
};
