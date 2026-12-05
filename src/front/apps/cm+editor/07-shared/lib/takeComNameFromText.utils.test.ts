import { describe, expect, it } from 'vitest';
import { takeComNameFromText } from './takeComNameFromText.utils';

describe('takeComNameFromText', () => {
  it('takes the first text line above which chords stand', () => {
    const source = `Em H7 Em
Вот волхвы с востока идут
Вторая строка текста`;

    expect(takeComNameFromText(source)).toBe('Вот волхвы с востока идут');
  });

  it('ignores a chordless first block and takes the chorded block text', () => {
    const source = `Вот волхвы с востока идут Песнь Возрождения

Куплет 1:
Em H7 Em
Вот волхвы с востока идут
Вторая строка текста`;

    expect(takeComNameFromText(source)).toBe('Вот волхвы с востока идут');
  });

  it('falls back to the first text line of the first text block without chords', () => {
    const source = `Первая строка текста
Вторая строка текста

Ещё один блок`;

    expect(takeComNameFromText(source)).toBe('Первая строка текста');
  });

  it('applies the en-ru visual lookalike replacement', () => {
    const source = `Em H7 Em
Boт вoлxвы c вocтoкa идyт`;

    expect(takeComNameFromText(source)).toBe('Вот волхвы с востока идут');
  });

  it('stays pure: the same source yields the same string and empty source yields null', () => {
    const source = `Am
Строка текста`;

    expect(takeComNameFromText(source)).toBe('Строка текста');
    expect(takeComNameFromText(source)).toBe('Строка текста');
    expect(takeComNameFromText('')).toBeNull();
  });
});
