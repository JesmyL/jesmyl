import { describe, expect, it } from 'vitest';

import { CmComTextReplacementScope } from 'shared/api';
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
  it('decodes every scope digit and the absent default', () => {
    expect(parseCmComTextReplacementOptions('s=1').scope).toBe(CmComTextReplacementScope.SimpleText);
    expect(parseCmComTextReplacementOptions('s=2').scope).toBe(CmComTextReplacementScope.TrackSlides);
    expect(parseCmComTextReplacementOptions('s=3').scope).toBe(3);
    expect(parseCmComTextReplacementOptions('').scope).toBe(CmComTextReplacementScope.TrackSlides);
  });

  it('decodes order wids into a set', () => {
    expect(parseCmComTextReplacementOptions('o=2;10').orderWids).toEqual(new Set([2, 10]));
  });

  it('decodes derived repeated-block wids into a set', () => {
    expect(parseCmComTextReplacementOptions('o=2;12.05').orderWids).toEqual(new Set([2, 12.05]));
  });

  it('decodes the valueless disabled flag', () => {
    expect(parseCmComTextReplacementOptions('').disabled).toBe(false);
    expect(parseCmComTextReplacementOptions('D').disabled).toBe(true);
    expect(parseCmComTextReplacementOptions('o=1&D&t=aaa')).toEqual({
      disabled: true,
      scope: CmComTextReplacementScope.TrackSlides,
      orderWids: new Set([1]),
      tails: ['aaa'],
    });
  });

  it.each(['x=1', 's=4', 's=0', 's=', 's=1=2', 's=1&s=2', 's=01', 's= 1', 't=zzz', 't=', 'o=x', 'o='])(
    'rejects %s with a plain string',
    expectPlainStringThrow,
  );

  it.each(['D&D', 'D=1', 'D=', 'D=1=2', 'x', 'd', 'o=1&d'])(
    'rejects disabled-flag malformed %s',
    expectPlainStringThrow,
  );
});
