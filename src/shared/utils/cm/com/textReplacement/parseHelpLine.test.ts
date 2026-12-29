import { describe, expect, it } from 'vitest';
import { parseCmComTextReplacementHelpLine } from './parseHelpLine';

describe('help line marker parser', () => {
  it('returns plain text when there are no markers', () => {
    expect(parseCmComTextReplacementHelpLine('обычный текст')).toEqual([{ text: 'обычный текст', isLiteral: false }]);
  });

  it('splits plain and literal segments', () => {
    expect(parseCmComTextReplacementHelpLine('Заменить {{$1}} и {{(?<имя>...)}} тут')).toEqual([
      { text: 'Заменить ', isLiteral: false },
      { text: '$1', isLiteral: true },
      { text: ' и ', isLiteral: false },
      { text: '(?<имя>...)', isLiteral: true },
      { text: ' тут', isLiteral: false },
    ]);
  });

  it('handles literals with single braces and backticks inside', () => {
    expect(parseCmComTextReplacementHelpLine('Квант {{{n,m}}} и {{$`}} и {{\\p{...}}}')).toEqual([
      { text: 'Квант ', isLiteral: false },
      { text: '{n,m}', isLiteral: true },
      { text: ' и ', isLiteral: false },
      { text: '$`', isLiteral: true },
      { text: ' и ', isLiteral: false },
      { text: '\\p{...}', isLiteral: true },
    ]);
  });

  it('keeps an unmatched marker as plain text', () => {
    expect(parseCmComTextReplacementHelpLine('тут {{незакрыто')).toEqual([
      { text: 'тут {{незакрыто', isLiteral: false },
    ]);
  });
});
