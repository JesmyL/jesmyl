import { StrRegExp } from 'regexpert';
import { CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';
import { describe, expect, it } from 'vitest';
import {
  applyCmComTextReplacements,
  CmComTextReplacementApplyContext,
  getCmComTextReplacementComputedCount,
} from 'shared/utils/cm/com/textReplacement';

const rule = (regExp: StrRegExp, replaceTo: string): CmComTextReplacementRule => [regExp, replaceTo, 'o=9&s=1'];
const context: CmComTextReplacementApplyContext = {
  comw: 10 as CmComWid,
  m: 20,
  scope: CmComTextReplacementScope.SimpleText,
  tail: null,
  ordw: 9 as CmComOrderWid,
};

describe('applyCmComTextReplacements cache', () => {
  it('reuses the cached result on repeated identical input', () => {
    const rules = [rule('/кот/g', 'пёс')];

    applyCmComTextReplacements('кот', rules, context);

    const computed = getCmComTextReplacementComputedCount();

    expect(applyCmComTextReplacements('кот', rules, context)).toBe('пёс');
    expect(getCmComTextReplacementComputedCount()).toBe(computed);
  });

  it.each<[string, Partial<CmComTextReplacementApplyContext>]>([
    ['comw', { comw: 11 as CmComWid }],
    ['m', { m: 21 }],
    ['scope', { scope: CmComTextReplacementScope.TrackSlides }],
    ['tail', { tail: 'aaa' as CmComTextReplacementApplyContext['tail'] }],
    ['ordw', { ordw: 8 as CmComOrderWid }],
  ])('does not reuse the cache when %s changes', (axis, patch) => {
    const rules = [rule('/кот/g', 'пёс')];
    const text = `кот ${axis}`;

    applyCmComTextReplacements(text, rules, context);

    const computed = getCmComTextReplacementComputedCount();

    applyCmComTextReplacements(text, rules, { ...context, ...patch });

    expect(getCmComTextReplacementComputedCount()).toBe(computed + 1);
  });
});
