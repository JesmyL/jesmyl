import { StrRegExp } from 'regexpert';
import { makeCmComTextReplacementRegExp, splitCmComTextReplacementRegExp } from './checkRegExp';
import { countCmComTextReplacementCapturingGroups } from './countCapturingGroups';
import { parseCmComTextReplacementNamedGroups } from './parseNamedGroups';
import { parseCmComTextReplacementNamedPattern } from './parseNamedPattern';

export const takeCmComTextReplacementNamedGroupsError = (
  regExp: StrRegExp | nil,
  namedGroupsRaw: string | nil,
): string | null => {
  if (namedGroupsRaw == null) return null;

  let namedGroups: Map<string, number>;
  try {
    namedGroups = parseCmComTextReplacementNamedGroups(namedGroupsRaw);
  } catch {
    return `ng=${namedGroupsRaw}`;
  }

  const { reg } = regExp ? makeCmComTextReplacementRegExp(regExp) : { reg: null };
  if (!reg) return null;

  const { pattern } = splitCmComTextReplacementRegExp(reg);
  const groupCount = countCmComTextReplacementCapturingGroups(pattern);
  const patternNamedGroups = parseCmComTextReplacementNamedPattern(pattern).namedGroups;

  for (const [name, groupi] of namedGroups) {
    if (groupi > groupCount) return `ng=${namedGroupsRaw}`;
    if (patternNamedGroups.size && patternNamedGroups.get(name) !== groupi) return `ng=${namedGroupsRaw}`;
  }

  return null;
};
