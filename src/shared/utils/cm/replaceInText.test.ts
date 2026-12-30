import { describe, expect, it } from 'vitest';
import { replaceInText } from './replaceInText';

const cases: [input: string, expected: string][] = [
  ['привет "мир" и "солнце"', 'привет «мир» и «солнце»'],
  ['он сказал "привет, как дела?" и ушёл', 'он сказал «привет, как дела?» и ушёл'],
  ['начало\n- пункт один\n- пункт два', 'начало\n—_пункт один\n—_пункт два'],
  ['слово- слово -слово слово - слово', 'слово_— слово -слово слово _— слово'],
  ['текст ( ") ещё ( " ) конец', 'текст  ещё ( „ ) конец'],
  ['quotes "a" "b" "c" and ( ") stuff - dash\n-end', ' «„ "\' ``    _— \n—_'],
  ['a "b" c "d" e "f"', ' «„  "\'  ``'],
  ['строка с "непарной кавычкой', 'строка с «непарной кавычкой'],
  ['one - two\n- three', ' _— \n—_'],
  ['минус- дефис, и - вот так', 'минус_— дефис, и _— вот так'],
  ['"a" and\n"b" then "c"', '«„ \n"\'  ``'],
  ['a ( „ ) b ( » ) c', ' (  )  (  ) '],
  ['под небом-', 'под небом_—'],
  ['раз-\nдва', 'раз_—\nдва'],
  ['раз -\nдва', 'раз_—\nдва'],
  ['раз-~', 'раз_—'],
  ['раз-\n', 'раз_—\n'],
  ['раз -', 'раз_—'],
  ['раз-\r\nдва', 'раз_—\r\nдва'],
  ['раз — два', 'раз _— два'],
  ['раз – два', 'раз _— два'],
];

describe('replaceInText', () => {
  it.each(cases)('keeps %j byte-identical', (input, expected) => {
    expect(replaceInText({ level: 0 }, input)).toBe(expected);
  });

  it('keeps extra displayable chars introduced by text replacements', () => {
    expect(replaceInText({ level: 0 }, '🐈мяу')).toBe('мяу');
    expect(replaceInText({ level: 0 }, '🐈мяу', '🐈')).toBe('🐈мяу');
    expect(replaceInText({ level: 0 }, '"🐈мяу"', '🐈')).toBe('«🐈мяу»');
  });

  it('carries the bracket level holder between calls', () => {
    const levelHolder = { level: 0 };

    expect(replaceInText(levelHolder, '"а')).toBe('«а');
    expect(levelHolder.level).toBe(1);
    expect(replaceInText(levelHolder, '"б')).toBe('„б');
  });
});
