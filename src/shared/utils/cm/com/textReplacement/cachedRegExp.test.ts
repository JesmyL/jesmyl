import { StrRegExp } from 'regexpert';
import { describe, expect, it } from 'vitest';
import { takeCmComTextReplacementRegExp } from './cachedRegExp';

const regExp = (value: string) => value as StrRegExp;

describe('takeCmComTextReplacementRegExp', () => {
  it('returns the same instance for identical stored strings', () => {
    expect(takeCmComTextReplacementRegExp(regExp('/a/g'))).toBe(takeCmComTextReplacementRegExp(regExp('/a/g')));
  });

  it('returns different instances for different stored strings', () => {
    expect(takeCmComTextReplacementRegExp(regExp('/a/g'))).not.toBe(takeCmComTextReplacementRegExp(regExp('/a/i')));
  });

  it('builds regexp from its pattern and flags', () => {
    const reg = takeCmComTextReplacementRegExp(regExp('/a/gi'));

    expect(reg.source).toBe('a');
    expect(reg.flags).toBe('gi');
  });
});
