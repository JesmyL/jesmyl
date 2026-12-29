import { CmComTextReplacementRule } from 'shared/api';
import {
  buildCmComTextReplacementRegExp,
  makeCmComTextReplacementRegExp,
  parseCmComTextReplacementNamedPattern,
  serializeCmComTextReplacementNamedGroups,
  takeCmComTextReplacementNamedBackrefsError,
} from 'shared/utils/cm/com/textReplacement';
import { makeCmEditorComTabRpRuleWithOptions } from './rules';

export const makeCmEditorComTabRpRegExpRule = (
  rule: CmComTextReplacementRule,
  displayPattern: string,
  flags: string,
): CmComTextReplacementRule | null => {
  if (!makeCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(displayPattern, flags)).reg) return null;
  const parsed = parseCmComTextReplacementNamedPattern(displayPattern);
  if (takeCmComTextReplacementNamedBackrefsError(displayPattern, parsed.namedGroups)) return null;
  const { reg } = makeCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(parsed.pattern, flags));
  if (!reg) return null;

  return makeCmEditorComTabRpRuleWithOptions([reg, rule[1], rule[2]], {
    namedGroups: parsed.namedGroups.size ? serializeCmComTextReplacementNamedGroups(parsed.namedGroups) : null,
  });
};

export const makeCmEditorComTabRpRegExpRuleWithFlags = (
  rule: CmComTextReplacementRule,
  storedPattern: string,
  flags: string,
): CmComTextReplacementRule | null => {
  const { reg } = makeCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(storedPattern, flags));
  if (!reg) return null;

  return [reg, rule[1], rule[2]];
};
