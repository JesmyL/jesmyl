import { HTMLElement } from 'node-html-parser';
import { makeRegExp } from 'regexpert';

export const takePageText = (root: HTMLElement, query?: string) => {
  if (!query) return '';

  return (root.querySelector(query)?.text ?? '')
    .replace(makeRegExp('/\\r/g'), '')
    .replace(makeRegExp('/[ \\t]+/g'), ' ')
    .replace(makeRegExp('/ *\\n */g'), '\n')
    .replace(makeRegExp('/\\n{3,}/g'), '\n\n')
    .trim();
};
