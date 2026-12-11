import { StrRegExp } from 'regexpert';
import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import {
  applyCmComTextReplacementRules,
  applyRpRulesToLines,
  makeCmComTextReplacementContextRules,
} from 'shared/utils/cm/com/textReplacement';
import { describe, expect, it } from 'vitest';

const rule = (regExp: StrRegExp, replaceTo: string, options: string): CmComTextReplacementRule => [
  regExp,
  replaceTo,
  options,
];
const make = makeCmComTextReplacementContextRules;
const simple = CmComTextReplacementScope.SimpleText;
const track = CmComTextReplacementScope.TrackSlides;

describe('rp preview rules', () => {
  it('filters rules by the simple flag and track tails', () => {
    const rules = [rule('/a/g', 'A', 's=1'), rule('/a/g', 'B', ''), rule('/a/g', 'C', 's=3')];
    expect(make(rules, simple, null).map(it => it.replaceTo)).toEqual(['A', 'C']);
    expect(make(rules, track, null).map(it => it.replaceTo)).toEqual([]);
  });

  it('filters track-scoped rules by the selected tail', () => {
    const rules = [rule('/a/g', 'A', 't=aaa')];
    expect(make(rules, track, 'bbb' as CmAudioTail)).toEqual([]);
    expect(make(rules, track, 'aaa' as CmAudioTail)).toHaveLength(1);
    expect(make(rules, simple, null)).toEqual([]);
  });

  it('applies order-bound rules only to matching blocks', () => {
    const rules = make([rule('/a/g', 'A', 'o=2&s=1')], simple, null);

    expect(applyCmComTextReplacementRules('a', 1 as CmComOrderWid, rules)).toBe('a');
    expect(applyCmComTextReplacementRules('a', 2 as CmComOrderWid, rules)).toBe('A');
  });

  it('applies simple-context rules per line and keeps the line count', () => {
    const rules = make([rule('/\\n/g', ' ', 'o=1&s=1'), rule('/a/g', 'A', 'o=1&s=1')], simple, null);
    expect(applyCmComTextReplacementRules('a\nb', 1 as CmComOrderWid, rules)).toBe('A b');
    expect(applyRpRulesToLines('a\nb', 1 as CmComOrderWid, rules)).toBe('A\nb');
  });

  it('produces zero diff for an order-less rule on every block', () => {
    const rules = make([rule('/a/g', 'A', 's=1')], simple, null);
    [1, 2, 3].forEach(ordw => expect(applyCmComTextReplacementRules('a', ordw as CmComOrderWid, rules)).toBe('a'));
  });
});
