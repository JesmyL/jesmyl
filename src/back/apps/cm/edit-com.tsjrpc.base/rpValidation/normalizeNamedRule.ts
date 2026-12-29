import { StrRegExp } from 'regexpert';
import { CmComTextReplacementRule } from 'shared/api';
import {
  buildCmComTextReplacementRegExp,
  parseCmComTextReplacementNamedPattern,
  parseCmComTextReplacementRegExp,
  replaceCmComTextReplacementNamedToNumeric,
  serializeCmComTextReplacementNamedGroups,
  splitCmComTextReplacementRegExp,
} from 'shared/utils/cm/com/textReplacement';

export const normalizeCmComRpNamedRule = (
  [regExp, replaceTo]: CmComTextReplacementRule,
  namedGroupsRaw: string | null,
): {
  regExp: StrRegExp;
  replaceTo: string;
  namedGroups: string | null;
} => {
  const { pattern, flags } = splitCmComTextReplacementRegExp(regExp);
  const parsedPattern = parseCmComTextReplacementNamedPattern(pattern);
  if (!parsedPattern.namedGroups.size) return { regExp, replaceTo, namedGroups: namedGroupsRaw };

  const plainRegExp = parseCmComTextReplacementRegExp(buildCmComTextReplacementRegExp(parsedPattern.pattern, flags));
  if (!plainRegExp) return { regExp, replaceTo, namedGroups: namedGroupsRaw };

  return {
    regExp: plainRegExp,
    replaceTo: replaceCmComTextReplacementNamedToNumeric(replaceTo, parsedPattern.namedGroups),
    namedGroups: serializeCmComTextReplacementNamedGroups(parsedPattern.namedGroups),
  };
};
