import { describe, expect, it } from 'vitest';
import { takeFlatCmComAudioMarkPack } from './takeFlatCmComAudioMarkPack.utils';

const selector = [22, 1, 2];

describe('takeFlatCmComAudioMarkPack', () => {
  it('keeps bare tuple and string selectors as-is', () => {
    expect(takeFlatCmComAudioMarkPack({ a1b2c3: { 1000: selector, 2000: 'label' } })).toEqual({
      a1b2c3: { '1000.0': selector, '2000.0': 'label' },
    });
  });

  it('flattens wrapped values to bare selectors', () => {
    expect(
      takeFlatCmComAudioMarkPack({
        a1b2c3: { 1000: { sel: selector, ns: 0 }, 2000: { sel: 'label', ns: 1 }, 3000: { sel: '' } },
      }),
    ).toEqual({ a1b2c3: { '1000.0': selector, '2000.0': 'label', '3000.0': '' } });
  });

  it('accepts both stored forms in one pack', () => {
    expect(takeFlatCmComAudioMarkPack({ a1b2c3: { 1000: selector, 2000: { sel: 'label', ns: 1 } } })).toEqual({
      a1b2c3: { '1000.0': selector, '2000.0': 'label' },
    });
  });

  it('drops deleted and unparsable keys', () => {
    expect(takeFlatCmComAudioMarkPack({ a1b2c3: { 1000: { ns: 1 }, 2000: 12, 3000: null, 4000: ['bad'] } })).toEqual({
      a1b2c3: {},
    });
  });

  it('renames integer-like keys to canonical form but keeps zero and decimal keys byte-for-byte', () => {
    expect(
      takeFlatCmComAudioMarkPack({
        a1b2c3: {
          12: selector,
          0: 'zero',
          '12.35': 'a',
          '12.1': 'b',
          '12.11': 'c',
          '0.11': 'd',
        },
      }),
    ).toEqual({
      a1b2c3: {
        '12.0': selector,
        '0': 'zero',
        '12.35': 'a',
        '12.1': 'b',
        '12.11': 'c',
        '0.11': 'd',
      },
    });
  });

  it('lets the existing canonical key win over a renamed integer-like duplicate', () => {
    const canonicalSelector = [22, 1, 4];
    const result = takeFlatCmComAudioMarkPack({ a1b2c3: { 12: selector, '12.0': canonicalSelector } });

    expect(result).toEqual({ a1b2c3: { '12.0': canonicalSelector } });
    expect(Object.keys(Object.values(result ?? {})[0] ?? {})).toEqual(['12.0']);
  });

  it('returns nil for a non-object pack', () => {
    expect(takeFlatCmComAudioMarkPack(null)).toBeNull();
    expect(takeFlatCmComAudioMarkPack('bad')).toBeNull();
  });
});
