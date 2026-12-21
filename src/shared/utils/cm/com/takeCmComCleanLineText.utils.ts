import { makeRegExp } from 'regexpert';

export const takeCmComCleanLineText = (line: string) => line.replace(makeRegExp('/_?(?:\\/+|\\\\+)_?/g'), '');
