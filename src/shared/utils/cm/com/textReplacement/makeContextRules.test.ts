import { StrRegExp } from 'regexpert';
import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { makeCmComTextReplacementContextRules } from './makeContextRules';

const rule = (options: string): CmComTextReplacementRule => ['/a/g' as StrRegExp, 'A', options];
const track = CmComTextReplacementScope.TrackSlides;
const simple = CmComTextReplacementScope.SimpleText;

describe('makeCmComTextReplacementContextRules', () => {
  it('excludes lineless rules from all contexts', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1')], track, null)).toEqual([]);
    expect(makeCmComTextReplacementContextRules([rule('o=1')], simple, null)).toEqual([]);
  });

  it('includes lineless rules only on explicit request', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1')], track, 'aaa' as CmAudioTail, false, true)).toHaveLength(
      1,
    );
    expect(makeCmComTextReplacementContextRules([rule('o=1')], simple, null, false, true)).toHaveLength(1);
  });

  it('keeps simple-flag rules only in the simple context', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1&s')], simple, null)).toHaveLength(1);
    expect(makeCmComTextReplacementContextRules([rule('o=1&s')], track, null)).toEqual([]);
    expect(makeCmComTextReplacementContextRules([rule('o=1&s')], track, 'aaa' as CmAudioTail)).toEqual([]);
  });

  it('keeps tail rules only in the matching track context', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1&t=aaa')], track, null)).toHaveLength(1);
    expect(makeCmComTextReplacementContextRules([rule('o=1&t=aaa')], track, 'aaa' as CmAudioTail)).toHaveLength(1);
    expect(makeCmComTextReplacementContextRules([rule('o=1&t=aaa')], track, 'bbb' as CmAudioTail)).toEqual([]);
    expect(makeCmComTextReplacementContextRules([rule('o=1&t=aaa')], simple, null)).toEqual([]);
  });

  it('includes rules with the flag and tails in both contexts', () => {
    const rules = [rule('o=1&s=3&t=aaa')];

    expect(makeCmComTextReplacementContextRules(rules, simple, null)).toHaveLength(1);
    expect(makeCmComTextReplacementContextRules(rules, track, 'aaa' as CmAudioTail)).toHaveLength(1);
  });
});
