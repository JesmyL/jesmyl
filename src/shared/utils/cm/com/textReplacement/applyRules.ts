import { CmComOrderWid } from 'shared/api';
import { CmComTextReplacementParsedRule } from './model';

export const applyCmComTextReplacementRules = (
  text: string,
  ordw: CmComOrderWid,
  rules: CmComTextReplacementParsedRule[],
) => rules.reduce((value, rule) => (rule.orderWids.has(ordw) ? value.replace(rule.reg, rule.replaceTo) : value), text);
