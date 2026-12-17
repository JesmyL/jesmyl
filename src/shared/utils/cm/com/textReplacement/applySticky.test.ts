import { StrRegExp } from 'regexpert';
import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';
import { describe, expect, it } from 'vitest';
import {
  applyCmComTextReplacementRules,
  applyCmComTextReplacements,
  CmComTextReplacementApplyContext,
  makeCmComTextReplacementContextRules,
} from 'shared/utils/cm/com/textReplacement';

const rule = (regExp: StrRegExp, replaceTo: string, options = ''): CmComTextReplacementRule => [
  regExp,
  replaceTo,
  options,
];
const context = (ordw: number): CmComTextReplacementApplyContext => ({
  comw: 10 as CmComWid,
  m: 20,
  scope: CmComTextReplacementScope.SimpleText,
  tail: null as CmAudioTail | nil,
  ordw: ordw as CmComOrderWid,
});

describe('applyCmComTextReplacements sticky rules', () => {
  it('applies a sticky rule from the block lastIndex', () => {
    const rules = [rule('/b/y', 'X', 'o=1:1;2:2&s')];

    expect(applyCmComTextReplacements('abc', rules, context(1))).toBe('aXc');
    expect(applyCmComTextReplacements('abc', rules, context(2))).toBe('abc');
  });

  it('sets lastIndex before every application and resets after failed match', () => {
    const rules = [rule('/b/y', 'X', 'o=1:1;2:9;3:1&s')];

    expect(applyCmComTextReplacements('abc', rules, context(1))).toBe('aXc');
    expect(applyCmComTextReplacements('abc', rules, context(2))).toBe('abc');
    expect(applyCmComTextReplacements('abc', rules, context(3))).toBe('aXc');
  });

  it('leaves non-sticky rules untouched', () => {
    const rules = [rule('/b/g', 'X', 'o=1&s')];

    expect(applyCmComTextReplacements('abcb', rules, context(1))).toBe('aXcX');
  });

  it('applies shared cached sticky rule with per-block lastIndex', () => {
    const rules = [rule('/b/y', 'X', 'o=1:1;2:2&s')];
    const first = makeCmComTextReplacementContextRules(rules, CmComTextReplacementScope.SimpleText, null);
    const second = makeCmComTextReplacementContextRules(rules, CmComTextReplacementScope.SimpleText, null);

    expect(first[0].reg).toBe(second[0].reg);
    expect(applyCmComTextReplacementRules('abc', 1 as CmComOrderWid, first)).toBe('aXc');
    expect(applyCmComTextReplacementRules('abc', 2 as CmComOrderWid, second)).toBe('abc');
    expect(applyCmComTextReplacementRules('abc', 1 as CmComOrderWid, second)).toBe('aXc');
  });
});
