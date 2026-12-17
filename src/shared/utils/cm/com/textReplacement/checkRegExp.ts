import { makeRegExp, StrRegExp, StrRegExpFlag } from 'regexpert';
import { objectKeys } from 'shared/utils/object.utils';
import { CmComTextReplacementRegExpParts } from './model';

const flagOrder: Record<StrRegExpFlag, true> = {
  d: true,
  g: true,
  i: true,
  m: true,
  s: true,
  u: true,
  v: true,
  y: true,
};

export const cmComTextReplacementRegExpFlags = objectKeys(flagOrder);

export const orderCmComTextReplacementRegExpFlags = (flags: string) =>
  cmComTextReplacementRegExpFlags.filter(flag => flags.includes(flag)).join('');

export const splitCmComTextReplacementRegExp = (value: string): CmComTextReplacementRegExpParts => {
  const lastSlash = value.lastIndexOf('/');
  if (lastSlash < 0) return { pattern: value, flags: '' };

  return {
    pattern: value.slice(value.startsWith('/') ? 1 : 0, lastSlash),
    flags: value.slice(lastSlash + 1),
  };
};

export const buildCmComTextReplacementRegExp = (pattern: string, flags: string): string =>
  `/${pattern}/${orderCmComTextReplacementRegExpFlags(flags)}`;

export const makeCmComTextReplacementRegExp = (value: string) => {
  try {
    makeRegExp(value as StrRegExp);

    return { reg: value as StrRegExp, error: null };
  } catch (error) {
    return { reg: null, error: `${error}` };
  }
};

export const checkIsCmComTextReplacementRegExp = (value: string) => makeCmComTextReplacementRegExp(value).reg !== null;

export const parseCmComTextReplacementRegExp = (value: string): StrRegExp | nil =>
  makeCmComTextReplacementRegExp(value).reg;
