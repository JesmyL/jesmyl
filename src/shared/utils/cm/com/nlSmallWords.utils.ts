import { makeRegExp } from 'regexpert';

export const normalizeCmNlSmallWord = (word: string) =>
  word.toLowerCase().replace(makeRegExp('/^[^a-zа-яё0-9]+|[^a-zа-яё0-9]+$/g'), '');

export const isCmNlSmallWord = (word: string, smallWords: readonly string[]) => {
  const normalized = normalizeCmNlSmallWord(word);

  return !!normalized && smallWords.includes(normalized);
};
