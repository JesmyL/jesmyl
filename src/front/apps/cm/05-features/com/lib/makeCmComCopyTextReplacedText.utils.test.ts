import { StrRegExp } from 'regexpert';
import { describe, expect, it } from 'vitest';
import { CmComOrderWid, CmComTextReplacementRule, CmComTextReplacementScope, CmComWid } from 'shared/api';
import { CmComOrderTextReplacementRenderValue } from '$cm/entities/com-order';
import { makeCmComCopyTextReplacedText } from './makeCmComCopyTextReplacedText.utils';

const ordw = 1 as CmComOrderWid;

const makeRp = (rules: CmComTextReplacementRule[]): CmComOrderTextReplacementRenderValue => ({
  comw: 10 as CmComWid,
  m: 20,
  rules,
  scope: CmComTextReplacementScope.SimpleText,
  tail: null,
});

const rule = (regExp: StrRegExp, replaceTo: string, options = 'o=1&s'): CmComTextReplacementRule => [
  regExp,
  replaceTo,
  options,
];

describe('makeCmComCopyTextReplacedText', () => {
  it('normalizes nbsp in raw text when there is no replacement value', () => {
    expect(makeCmComCopyTextReplacedText('мир_и кот', ordw, null)).toBe('мир и кот');
  });

  it('matches a rule against the raw text that still contains nbsp', () => {
    expect(makeCmComCopyTextReplacedText('мир_и далеко', ordw, makeRp([rule('/мир_и/g', 'покой')]))).toBe(
      'покой далеко',
    );
  });

  it('normalizes nbsp inserted by a replacement', () => {
    expect(makeCmComCopyTextReplacedText('серый кот', ordw, makeRp([rule('/кот/g', 'пёс_и')]))).toBe('серый пёс и');
  });

  it('preserves the line count', () => {
    const lines = makeCmComCopyTextReplacedText('а_б\nв_г\nд', ordw, makeRp([rule('/а_б/g', 'А_Б')])).split('\n');

    expect(lines).toHaveLength(3);
  });
});
