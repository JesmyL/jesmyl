import { CmComOrderWid } from 'shared/api';
import { applyCmComTextReplacementRules } from './applyRules';
import { CmComTextReplacementParsedRule } from './model';

export const applyRpRulesToLines = (text: string, ordw: CmComOrderWid, rules: CmComTextReplacementParsedRule[]) =>
  text
    .split('\n')
    .map(line => applyCmComTextReplacementRules(line, ordw, rules))
    .join('\n');
