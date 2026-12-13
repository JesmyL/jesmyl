import { describe, expect, it } from 'vitest';
import { takeFlatCmComAudioMarkPack } from './takeFlatCmComAudioMarkPack.utils';

const selector = [22, 1, 2];

describe('takeFlatCmComAudioMarkPack', () => {
  it('keeps bare tuple and string selectors as-is', () => {
    expect(takeFlatCmComAudioMarkPack({ a1b2c3: { 1000: selector, 2000: 'label' } })).toEqual({
      a1b2c3: { 1000: selector, 2000: 'label' },
    });
  });

  it('flattens wrapped values to bare selectors', () => {
    expect(
      takeFlatCmComAudioMarkPack({
        a1b2c3: { 1000: { sel: selector, ns: 0 }, 2000: { sel: 'label', ns: 1 }, 3000: { sel: '' } },
      }),
    ).toEqual({ a1b2c3: { 1000: selector, 2000: 'label', 3000: '' } });
  });

  it('accepts both stored forms in one pack', () => {
    expect(takeFlatCmComAudioMarkPack({ a1b2c3: { 1000: selector, 2000: { sel: 'label', ns: 1 } } })).toEqual({
      a1b2c3: { 1000: selector, 2000: 'label' },
    });
  });

  it('drops deleted and unparsable keys', () => {
    expect(takeFlatCmComAudioMarkPack({ a1b2c3: { 1000: { ns: 1 }, 2000: 12, 3000: null, 4000: ['bad'] } })).toEqual({
      a1b2c3: {},
    });
  });

  it('returns nil for a non-object pack', () => {
    expect(takeFlatCmComAudioMarkPack(null)).toBeNull();
    expect(takeFlatCmComAudioMarkPack('bad')).toBeNull();
  });
});
