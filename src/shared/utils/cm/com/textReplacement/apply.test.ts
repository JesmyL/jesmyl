import { StrRegExp } from 'regexpert';
import { CmAudioTail, CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { applyCmComTextReplacements, CmComTextReplacementApplyContext } from 'shared/utils/cm/com/textReplacement';

const rule = (regExp: StrRegExp, replaceTo: string, options = ''): CmComTextReplacementRule => [
  regExp,
  replaceTo,
  options,
];
const context = (
  ordw = 1,
  scope: CmComTextReplacementScope | 3 = CmComTextReplacementScope.SimpleText,
  tail: CmAudioTail | nil = null,
): CmComTextReplacementApplyContext => ({ comw: 10 as CmComWid, m: 20, scope, tail, ordw: ordw as CmComOrderWid });

describe('applyCmComTextReplacements', () => {
  it('applies rules sequentially', () => {
    const rules = [rule('/кот/g', 'пёс', 'o=1&s=1'), rule('/пёс/g', 'волк', 'o=1&s=1')];

    expect(applyCmComTextReplacements('кот', rules, context())).toBe('волк');
  });

  it('filters by scope, tail and order', () => {
    const rules = [
      rule('/а/g', 'А', 'o=1;2&s=1'),
      rule('/б/g', 'Б', 'o=1;2'),
      rule('/в/g', 'В', 'o=1;2&t=aaa'),
      rule('/г/g', 'Г', 'o=2&s=3'),
    ];
    const text = 'абвг';

    expect(applyCmComTextReplacements(text, rules, context(2))).toBe('АбвГ');
    expect(
      applyCmComTextReplacements(text, rules, context(2, CmComTextReplacementScope.TrackSlides, 'bbb' as CmAudioTail)),
    ).toBe('абвГ');
    expect(
      applyCmComTextReplacements(text, rules, context(2, CmComTextReplacementScope.TrackSlides, 'aaa' as CmAudioTail)),
    ).toBe('абВГ');
    expect(applyCmComTextReplacements(text, rules, context(1, CmComTextReplacementScope.TrackSlides))).toBe('абВг');
  });

  it('silently skips invalid regexps', () => {
    const rules = [rule('/[/g', 'пёс', 'o=3&s=1'), rule('/кот/g', 'волк', 'o=3&s=1')];

    expect(applyCmComTextReplacements('кот', rules, context(3))).toBe('волк');
  });
});
