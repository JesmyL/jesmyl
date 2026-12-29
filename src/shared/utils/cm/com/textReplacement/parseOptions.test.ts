import { describe, expect, it } from 'vitest';

import { parseCmComTextReplacementOptions } from 'shared/utils/cm/com/textReplacement';

const expectPlainStringThrow = (options: string) => {
  try {
    parseCmComTextReplacementOptions(options);
    expect.unreachable();
  } catch (error) {
    expect(typeof error).toBe('string');
  }
};

describe('parseCmComTextReplacementOptions', () => {
  it('decodes the bare simple flag and the absent default', () => {
    expect(parseCmComTextReplacementOptions('s').hasSimple).toBe(true);
    expect(parseCmComTextReplacementOptions('s&o=1').hasSimple).toBe(true);
    expect(parseCmComTextReplacementOptions('').hasSimple).toBe(false);
  });

  it('accepts old scope values as the simple flag', () => {
    expect(parseCmComTextReplacementOptions('s=1').hasSimple).toBe(true);
    expect(parseCmComTextReplacementOptions('s=2').hasSimple).toBe(false);
    expect(parseCmComTextReplacementOptions('s=3').hasSimple).toBe(true);
  });
  it('decodes the bare allow-symbols flag', () => {
    expect(parseCmComTextReplacementOptions('S').allowSymbols).toBe(true);
    expect(parseCmComTextReplacementOptions('S&o=1').allowSymbols).toBe(true);
    expect(parseCmComTextReplacementOptions('').allowSymbols).toBe(false);
  });

  it('decodes order wids into a set', () => {
    expect(parseCmComTextReplacementOptions('o=2;10').orderWids).toEqual(
      new Map([
        [2, 0],
        [10, 0],
      ]),
    );
  });

  it('decodes derived repeated-block wids into a set', () => {
    expect(parseCmComTextReplacementOptions('o=2;12.05').orderWids).toEqual(
      new Map([
        [2, 0],
        [12.05, 0],
      ]),
    );
  });

  it('decodes the valueless flags', () => {
    expect(parseCmComTextReplacementOptions('').disabled).toBe(false);
    expect(parseCmComTextReplacementOptions('D').disabled).toBe(true);
    expect(parseCmComTextReplacementOptions('o=1&D&t=aaa')).toEqual({
      disabled: true,
      allowSymbols: false,
      hasSimple: false,
      orderWids: new Map([[1, 0]]),
      tails: ['aaa'],
      namedGroups: null,
    });
  });

  it('keeps the raw named groups value', () => {
    expect(parseCmComTextReplacementOptions('o=1&ng=b;;a&s').namedGroups).toBe('b;;a');
    expect(parseCmComTextReplacementOptions('ng=').namedGroups).toBe('');
    expect(parseCmComTextReplacementOptions('o=1').namedGroups).toBe(null);
  });

  it.each([
    'x=1',
    's=4',
    's=0',
    's=',
    's=1=2',
    's=1&s=2',
    's&s',
    's=01',
    's= 1',
    't=zzz',
    't=',
    'o=x',
    'o=',
    'o=1:-2',
    'o=1:1.5',
    'o=1:abc',
    'o=1:',
    'S=1',
    'S=',
    'S=1=2',
    'S&S',
  ])('rejects %s with a plain string', expectPlainStringThrow);

  it.each(['D&D', 'D=1', 'D=', 'D=1=2', 'x', 'd', 'o=1&d'])(
    'rejects disabled-flag malformed %s',
    expectPlainStringThrow,
  );
});
