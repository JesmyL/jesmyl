import { makeRegExp, StrRegExp } from 'regexpert';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from '../const';
import { makeCmComTextReplacementRegExp, splitCmComTextReplacementRegExp } from './checkRegExp';
import { countCmComTextReplacementCapturingGroups } from './countCapturingGroups';
import { CmComTextReplacementInvalidSymbols } from './model';

export const takeCmComTextReplacementInvalidSymbols = (
  replaceTo: string,
  regExp: StrRegExp | nil,
): CmComTextReplacementInvalidSymbols | null => {
  let groupCount: number | null = null;

  if (regExp) {
    const { reg } = makeCmComTextReplacementRegExp(regExp);
    if (reg) groupCount = countCmComTextReplacementCapturingGroups(splitCmComTextReplacementRegExp(reg).pattern);
  }

  let mistakes = '';
  const textWithIncorrects = replaceTo.replace(
    makeRegExp(`/(\\$\\d+|\\$[&$\`'])|[^${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}]+/gi`),
    (all, dollarToken: string | und) => {
      if (dollarToken !== undefined) {
        const groupi = Number(dollarToken.slice(1));
        if (groupCount !== null && Number.isInteger(groupi) && groupi >= 1 && groupi <= groupCount) return all;
      }

      mistakes += all;
      return `[${all}]`;
    },
  );

  return textWithIncorrects === replaceTo ? null : { mistakes, textWithIncorrects };
};
