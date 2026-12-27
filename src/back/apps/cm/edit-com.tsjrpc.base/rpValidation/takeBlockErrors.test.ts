import { Langi } from 'shared/api';
import { describe, expect, it } from 'vitest';
import { takeCmComRpBlockErrors } from './takeBlockErrors';

describe('rp block errors', () => {
  it('does not report invalid symbols for raw text with hyphens and straight quotes', () => {
    const errors = takeCmComRpBlockErrors('я - "он" \'мой\'', Langi.Ru);

    expect(errors.some(error => error.includes('недопустимые символы'))).toBe(false);
  });

  it('does not report invalid symbols in the resulting text', () => {
    const errors = takeCmComRpBlockErrors('кто же я, что Божий% свет', Langi.Ru);

    expect(errors.some(error => error.includes('недопустимые символы'))).toBe(false);
  });

  it('keeps only the line number in line-length errors', () => {
    const errors = takeCmComRpBlockErrors('а'.repeat(61), Langi.Ru);

    expect(errors).toContain('Строка 1 слишком длинная:');
  });

  it('keeps quote-pairing warnings', () => {
    const errors = takeCmComRpBlockErrors('он сказал "привет', Langi.Ru);

    expect(errors).toContain('В тексте присутствует непарное количество кавычек.');
  });

  it('returns single-line messages', () => {
    const errors = takeCmComRpBlockErrors('кто же я, что Божий% свет\n' + 'а'.repeat(61), Langi.Ru);

    expect(errors.every(error => !error.includes('\n'))).toBe(true);
  });
});
