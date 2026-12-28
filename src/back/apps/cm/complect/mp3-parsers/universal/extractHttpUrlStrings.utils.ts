import { makeRegExp } from 'regexpert';

export const extractHttpUrlStrings = (text: string): string[] =>
  text.match(makeRegExp('/https?:\\/\\/[^\\s"\'<>`\\\\()]+/gi')) ?? [];
