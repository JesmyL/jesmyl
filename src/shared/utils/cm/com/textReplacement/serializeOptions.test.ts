import { describe, expect, it } from 'vitest';

import {
  parseCmComTextReplacementOptions,
  serializeCmComTextReplacementOptions,
} from 'shared/utils/cm/com/textReplacement';

const reserialize = (options: string) =>
  serializeCmComTextReplacementOptions(parseCmComTextReplacementOptions(options));

describe('serializeCmComTextReplacementOptions', () => {
  it('round-trips a canonical string unchanged', () => {
    expect(reserialize('o=2;10&s&t=aaa;bbb')).toBe('o=2;10&s&t=aaa;bbb');
  });

  it('canonicalizes old scope values, keys, tails and order wids', () => {
    expect(reserialize('t=bbb;aaa&s=3&o=10;2')).toBe('o=2;10&s&t=aaa;bbb');
    expect(reserialize('s=1&o=1')).toBe('o=1&s');
  });

  it('omits the simple flag when the old scope turns it off', () => {
    expect(reserialize('s=2&t=aaa&o=1')).toBe('o=1&t=aaa');
    expect(reserialize('')).toBe('');
  });

  it('serializes the disabled flag first as a valueless key', () => {
    expect(reserialize('o=1&D&t=aaa')).toBe('D&o=1&t=aaa');
    expect(reserialize('D&o=2;10&s=1&t=aaa;bbb')).toBe('D&o=2;10&s&t=aaa;bbb');
    expect(reserialize('D')).toBe('D');
  });

  it('serializes the allow-symbols flag between the disabled and order keys', () => {
    expect(reserialize('t=aaa&o=1&S')).toBe('S&o=1&t=aaa');
    expect(reserialize('s&D&o=1&S')).toBe('D&S&o=1&s');
  });

  it('sorts the named groups key between S and o and canonicalizes positional lists', () => {
    expect(reserialize('t=aaa&o=1&s&ng=;b&S&D')).toBe('D&S&ng=;b&o=1&s&t=aaa');
    expect(reserialize('ng=n;;n1')).toBe('ng=n;;n1');
    expect(reserialize('ng=n;;')).toBe('ng=n');
    expect(reserialize('ng=;;')).toBe('');
  });

  it('keeps malformed named groups raw and omits empty ng', () => {
    expect(reserialize('o=1&ng=bad:1')).toBe('ng=bad:1&o=1');
    expect(reserialize('ng=')).toBe('');
    expect(reserialize('ng=a;a')).toBe('ng=a;a');
  });
});
