import { CmComTextReplacementRule } from 'shared/api';
import { parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';
import { describe, expect, it } from 'vitest';
import { makeCmEditorComTabRpRuleDisplayView } from './namedRuleView';

const rule = (regExp: CmComTextReplacementRule[0], replaceTo: string, options = 'o=1&s'): CmComTextReplacementRule => [
  regExp,
  replaceTo,
  options,
];

describe('rp rule card display view', () => {
  it('shows named groups and named references for a rule with ng', () => {
    const item = rule('/(a)(b)/g', '$1-$2', 'ng=x;y&o=1&s');

    expect(makeCmEditorComTabRpRuleDisplayView(item, parseCmComTextReplacementOptions(item[2]))).toEqual({
      regExp: '/(?<x>a)(?<y>b)/g',
      replaceTo: '$<x>-$<y>',
    });
  });

  it('keeps rules without named groups unchanged', () => {
    const item = rule('/(a)(b)/g', '$1$2');

    expect(makeCmEditorComTabRpRuleDisplayView(item, parseCmComTextReplacementOptions(item[2]))).toEqual({
      regExp: '/(a)(b)/g',
      replaceTo: '$1$2',
    });
  });

  it('converts stored backreferences to named ones too', () => {
    const item = rule('/(a)\\1/g', '$1', 'ng=x&o=1&s');

    expect(makeCmEditorComTabRpRuleDisplayView(item, parseCmComTextReplacementOptions(item[2]))).toEqual({
      regExp: '/(?<x>a)\\k<x>/g',
      replaceTo: '$<x>',
    });
  });

  it('keeps the raw rule content for unparseable options and disabled rules', () => {
    const raw = rule('/(a)/g', '$1');
    const disabled = rule('/(a)/g', '$1', 'D&ng=x&o=1&s');

    expect(makeCmEditorComTabRpRuleDisplayView(raw, 'invalid')).toEqual({ regExp: '/(a)/g', replaceTo: '$1' });
    expect(makeCmEditorComTabRpRuleDisplayView(disabled, parseCmComTextReplacementOptions(disabled[2]))).toEqual({
      regExp: '/(?<x>a)/g',
      replaceTo: '$<x>',
    });
  });
});
