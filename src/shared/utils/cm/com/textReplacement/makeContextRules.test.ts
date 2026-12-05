import { StrRegExp } from 'regexpert';
import { CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { makeCmComTextReplacementContextRules } from './makeContextRules';

const rule = (options: string): CmComTextReplacementRule => ['/a/g' as StrRegExp, 'A', options];
const track = CmComTextReplacementScope.TrackSlides;
const simple = CmComTextReplacementScope.SimpleText;

describe('makeCmComTextReplacementContextRules tails', () => {
  it('excludes track-only rules without tails from the track context', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1')], track, null)).toEqual([]);
  });

  it('keeps combined-scope rules without tails in both contexts', () => {
    const rules = [rule('o=1&s=3')];

    expect(makeCmComTextReplacementContextRules(rules, track, null)).toHaveLength(1);
    expect(makeCmComTextReplacementContextRules(rules, simple, null)).toHaveLength(1);
  });

  it('keeps track-only rules that list tails', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1&t=aaa')], track, null)).toHaveLength(1);
  });

  it('includes track-only rules without tails on explicit request', () => {
    expect(makeCmComTextReplacementContextRules([rule('o=1')], track, null, false, true)).toHaveLength(1);
  });
});
