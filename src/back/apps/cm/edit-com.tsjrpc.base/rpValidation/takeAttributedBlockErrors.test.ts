import { StrRegExp } from 'regexpert';
import { CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { takeCmComRpAttributedErrors } from './takeAttributedBlockErrors';

const scope = CmComTextReplacementScope.SimpleText;
const wid = 1 as CmComOrderWid;
const long = 'а'.repeat(61);
const rule = (regExp: StrRegExp, replaceTo: string): CmComTextReplacementRule => [regExp, replaceTo, 'o=1&s=1'];
const take = (text: string, rules: CmComTextReplacementRule[]) =>
  takeCmComRpAttributedErrors(text, wid, rules, scope, null, Langi.Ru);

describe('rp attributed block errors', () => {
  it('attributes an error to the rule that introduced it', () => {
    const result = take('а', [rule('/а/g', 'о'), rule('/о/g', long)]);

    expect(result.text).toBe(long);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.every(({ rulei }) => rulei === 1)).toBe(true);
  });

  it('does not attribute errors already present in the original text', () => {
    const result = take(long, [rule('/а/g', 'о')]);

    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.every(({ rulei }) => rulei === undefined)).toBe(true);
  });

  it('attributes a chained error to the exact later rule', () => {
    const result = take('а', [rule('/а/g', 'б'), rule('/б/g', 'в'), rule('/в/g', long)]);

    expect(result.text).toBe(long);
    expect(result.errors.every(({ rulei }) => rulei === 2)).toBe(true);
  });

  it('keeps attribution stable when later rules change unrelated text', () => {
    const changed = take('аб', [rule('/а/g', long), rule('/б/g', 'в')]);
    const preexisting = take(long + 'б', [rule('/б/g', 'в')]);

    expect(changed.errors.every(({ rulei }) => rulei === 0)).toBe(true);
    expect(preexisting.errors.every(({ rulei }) => rulei === undefined)).toBe(true);
  });

  it('returns no errors for clean text', () => {
    expect(take('а', [rule('/а/g', 'о')]).errors).toEqual([]);
  });
});
