import { makeRegExp, StrRegExp } from 'regexpert';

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
