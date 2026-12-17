import { StrRegExp } from 'regexpert';
import { splitCmComTextReplacementRegExp } from './checkRegExp';

const maxCacheSize = 2000;
const regExpCache = new Map<string, RegExp>();

export const takeCmComTextReplacementRegExp = (value: StrRegExp): RegExp => {
  const cached = regExpCache.get(value);
  if (cached !== undefined) return cached;

  const { pattern, flags } = splitCmComTextReplacementRegExp(value);
  const reg = new RegExp(pattern, flags);

  if (regExpCache.size >= maxCacheSize) regExpCache.clear();
  regExpCache.set(value, reg);

  return reg;
};
