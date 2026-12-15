// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { textToNormalizedNewlines } from './string.utils';

const cases: [input: string, expected: string][] = [
  ['a\r\nb', 'a\nb'],
  ['a\rb', 'a\nb'],
  ['a\rb\rc', 'a\nb\nc'],
  ['a\nb', 'a\nb'],
  ['', ''],
];

describe('textToNormalizedNewlines', () => {
  it.each(cases)('normalizes %j to %j', (input, expected) => {
    expect(textToNormalizedNewlines(input)).toBe(expected);
  });
});
