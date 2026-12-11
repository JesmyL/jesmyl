import { describe, expect, it } from 'vitest';
import { takeLegacyCmComAudioMarkPack } from './takeLegacyCmComAudioMarkPack.utils';

const selector = [22, 1, 2];

describe('takeLegacyCmComAudioMarkPack', () => {
  it('strips explicit pack values back to bare selectors', () => {
    expect(
      takeLegacyCmComAudioMarkPack({
        a1b2c3: { 1000: { sel: selector, ns: 0 }, 2000: { sel: 'label', ns: 1 } },
      }),
    ).toEqual({ a1b2c3: { 1000: selector, 2000: 'label' } });
  });

  it('keeps legacy bare-selector packs untouched', () => {
    expect(takeLegacyCmComAudioMarkPack({ a1b2c3: { 1000: selector, 2000: 'label' } })).toEqual({
      a1b2c3: { 1000: selector, 2000: 'label' },
    });
  });

  it('drops values whose selector cannot be parsed', () => {
    expect(takeLegacyCmComAudioMarkPack({ a1b2c3: { 1000: { ns: 1 }, 2000: 12 } })).toEqual({ a1b2c3: {} });
  });

  it('returns nil for a non-object pack', () => {
    expect(takeLegacyCmComAudioMarkPack(null)).toBeNull();
    expect(takeLegacyCmComAudioMarkPack('bad')).toBeNull();
  });
});
