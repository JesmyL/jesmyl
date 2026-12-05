import { describe, expect, it } from 'vitest';

import {
  parseCmComTextReplacementOptions,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';

const reserialize = (options: string) =>
  serializeCmComTextReplacementOptions(parseCmComTextReplacementOptions(options));

describe('serializeCmComTextReplacementOptions', () => {
  it('round-trips a canonical string unchanged', () => {
    expect(reserialize('o=2;10&s=1&t=aaa;bbb')).toBe('o=2;10&s=1&t=aaa;bbb');
  });

  it('canonicalizes keys, tails and order wids by ASC', () => {
    expect(reserialize('t=bbb;aaa&s=3&o=10;2')).toBe('o=2;10&s=3&t=aaa;bbb');
  });

  it('omits the track-slides-only scope', () => {
    expect(reserialize('s=2&t=aaa&o=1')).toBe('o=1&t=aaa');
    expect(reserialize('')).toBe('');
  });

  it('serializes the disabled flag first as a valueless key', () => {
    expect(reserialize('o=1&D&t=aaa')).toBe('D&o=1&t=aaa');
    expect(reserialize('D&o=2;10&s=1&t=aaa;bbb')).toBe('D&o=2;10&s=1&t=aaa;bbb');
    expect(reserialize('D')).toBe('D');
  });
});
