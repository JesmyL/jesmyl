import { makeRegExp } from 'regexpert';
import { displayableTextBlockCharsStr, textBlockAvailSymbolsStr } from './const';

export const takeTextBlockIncorrectSymbols = (text: string, extraAvailSymbols = '') => {
  let mistakes = '';
  const textWithIncorrects = text.replace(
    makeRegExp(`/[^${displayableTextBlockCharsStr}${textBlockAvailSymbolsStr}${extraAvailSymbols}]+/gi`),
    all => {
      mistakes += all;
      return `[${all}]`;
    },
  );

  return { mistakes, textWithIncorrects, isIncorrect: textWithIncorrects !== text };
};
