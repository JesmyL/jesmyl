import { makeRegExp } from 'regexpert';

export const audioMd5Reg = makeRegExp('/^[0-9a-f]{32}$/i');
