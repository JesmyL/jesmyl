import { CmComOrderWid } from 'shared/api';
import { applyCmComTextReplacementRules } from './applyRules';
import { CmComTextReplacementParsedRule } from './model';

export const applyRpRulesToLines = (text: string, ordw: CmComOrderWid, rules: CmComTextReplacementParsedRule[]) => {
  let offset = 0;

  return text
    .split('\n')
    .map(line => {
      const replaced = applyCmComTextReplacementRules(line, ordw, rules, offset);
      offset += line.length + 1;

      return replaced;
    })
    .join('\n');
};
