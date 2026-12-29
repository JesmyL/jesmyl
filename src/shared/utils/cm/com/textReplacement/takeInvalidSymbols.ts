import { makeRegExp, StrRegExp } from 'regexpert';
import { CmComTextReplacementValidationPatterns } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { makeCmComTextReplacementRegExp, splitCmComTextReplacementRegExp } from './checkRegExp';
import { countCmComTextReplacementCapturingGroups } from './countCapturingGroups';
import { isAcceptedCmComTextReplacementPlaceholder } from './isAcceptedPlaceholder';
import { CmComTextReplacementInvalidSymbols } from './model';

export const takeCmComTextReplacementInvalidSymbols = (
  replaceTo: string,
  regExp: StrRegExp | nil,
  patterns: CmComTextReplacementValidationPatterns,
  namedGroups: Map<string, number> = new Map(),
): CmComTextReplacementInvalidSymbols | null => {
  let groupCount: number | null = null;

  if (regExp) {
    const { reg } = makeCmComTextReplacementRegExp(regExp);
    if (reg) groupCount = countCmComTextReplacementCapturingGroups(splitCmComTextReplacementRegExp(reg).pattern);
  }

  let mistakes = '';
  const textWithIncorrects = replaceTo.replace(
    makeRegExp(`/(${patterns.placeholdersPattern})|[^${patterns.allowedSymbolsPattern}]+/gi`),
    (all, placeholder: string | und) => {
      if (
        placeholder !== undefined &&
        isAcceptedCmComTextReplacementPlaceholder(placeholder, groupCount, namedGroups)
      ) {
        return all;
      }

      mistakes += all;
      return `[${all}]`;
    },
  );

  return textWithIncorrects === replaceTo ? null : { mistakes, textWithIncorrects };
};
