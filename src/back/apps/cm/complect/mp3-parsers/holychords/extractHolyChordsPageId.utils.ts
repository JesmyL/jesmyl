import { makeRegExp } from 'regexpert';

export const extractHolyChordsPageId = (src: string) => {
  try {
    return new URL(src).pathname.split('/').find(segment => makeRegExp('/^\\d+$/').test(segment)) ?? null;
  } catch {
    return null;
  }
};
