import { CmComOrderWid } from 'shared/api';
import { CmComTextReplacementParsedRule } from './model';

export const applyCmComTextReplacementRules = (
  text: string,
  ordw: CmComOrderWid,
  rules: CmComTextReplacementParsedRule[],
  textOffset = 0,
) =>
  rules.reduce((value, rule) => {
    const lastIndex = rule.orderWids.get(ordw);
    if (lastIndex === undefined) return value;

    if (rule.reg.flags.includes('y')) {
      const nextLastIndex = rule.reg.flags.includes('g') ? lastIndex : lastIndex - textOffset;
      if (nextLastIndex < 0) return value;

      rule.reg.lastIndex = nextLastIndex;
    }

    return value.replace(rule.reg, rule.replaceTo);
  }, text);
