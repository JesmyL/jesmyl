import { StrRegExp } from 'regexpert';
import { CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';
import { describe, expect, it } from 'vitest';
import {
  applyCmComTextReplacements,
  applyRpRulesToLines,
  CmComTextReplacementApplyContext,
  makeCmComTextReplacementContextRules,
} from 'shared/utils/cm/com/textReplacement';

const rule = (regExp: string, replaceTo: string, options: string): CmComTextReplacementRule => [
  regExp as StrRegExp,
  replaceTo,
  options,
];
const context = (ordw: number): CmComTextReplacementApplyContext => ({
  comw: 10 as CmComWid,
  m: 20,
  scope: CmComTextReplacementScope.SimpleText,
  tail: null,
  ordw: ordw as CmComOrderWid,
});

describe('applyCmComTextReplacements integration', () => {
  it('applies non-sticky /tempo/gi with suffixed wids and plain s', () => {
    const rules = [rule('/tempo/gi', 'X', 'o=2.3:12;2.6&s')];
    expect(applyCmComTextReplacements('Tempo tempo', rules, context(2.3))).toBe('X X');
    expect(applyCmComTextReplacements('Tempo tempo', rules, context(2.6))).toBe('X X');
  });

  it('applies /^$/g-style rule to empty text', () => {
    expect(applyCmComTextReplacements('', [rule('/^$/g', 'X', 'o=2.3:12;2.6&s')], context(2.3))).toBe('X');
  });

  it('applies sticky rule from per-block index', () => {
    const rules = [rule('/b/y', 'X', 'o=2.7:1;2.4:2&s')];
    expect(applyCmComTextReplacements('abc', rules, context(2.7))).toBe('aXc');
    expect(applyCmComTextReplacements('abc', rules, context(2.4))).toBe('abc');
  });

  it('applies sticky rule block index to later lines', () => {
    const rules = [rule('/d/y', 'X', 'o=2.3:4&s')];
    const parsed = makeCmComTextReplacementContextRules(rules, CmComTextReplacementScope.SimpleText, null);
    expect(applyRpRulesToLines('abc\ndef', 2.3 as CmComOrderWid, parsed)).toBe('abc\nXef');
  });
});
