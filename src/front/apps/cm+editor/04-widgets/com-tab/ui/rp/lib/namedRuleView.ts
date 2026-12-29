import { CmComTextReplacementRule } from 'shared/api';
import {
  buildCmComTextReplacementRegExp,
  CmComTextReplacementOptions,
  insertCmComTextReplacementNamedGroups,
  replaceCmComTextReplacementNumericToNamed,
  splitCmComTextReplacementRegExp,
  takeCmComTextReplacementNamedGroups,
} from 'shared/utils/cm/com/textReplacement';
import { CmEditorComTabRpRuleDisplayView } from './option.model';

export const makeCmEditorComTabRpRuleDisplayView = (
  rule: CmComTextReplacementRule,
  options: CmComTextReplacementOptions | string,
): CmEditorComTabRpRuleDisplayView => {
  if (typeof options === 'string') return { regExp: rule[0], replaceTo: rule[1] };
  const namedGroups = takeCmComTextReplacementNamedGroups(options.namedGroups);
  if (!namedGroups.size) return { regExp: rule[0], replaceTo: rule[1] };

  const { pattern, flags } = splitCmComTextReplacementRegExp(rule[0]);

  return {
    regExp: buildCmComTextReplacementRegExp(insertCmComTextReplacementNamedGroups(pattern, namedGroups), flags),
    replaceTo: replaceCmComTextReplacementNumericToNamed(rule[1], namedGroups),
  };
};
