import { describe, expect, it } from 'vitest';
import { parseCmComAudioMarkPack, parseCmComAudioMarkPackValue } from './parseCmComAudioMarkPack.utils';

const selector = [22, 1, 2];

describe('parseCmComAudioMarkPackValue', () => {
  it('packs a legacy bare tuple selector with a nil namespace', () => {
    expect(parseCmComAudioMarkPackValue(selector)).toEqual({ sel: selector, ns: null });
  });

  it('packs a legacy bare string selector with a nil namespace', () => {
    expect(parseCmComAudioMarkPackValue('Моя метка')).toEqual({ sel: 'Моя метка', ns: null });
  });

  it('keeps an explicit v3 pack value and its namespace', () => {
    expect(parseCmComAudioMarkPackValue({ sel: selector, ns: 1 })).toEqual({ sel: selector, ns: 1 });
    expect(parseCmComAudioMarkPackValue({ sel: '', ns: 0 })).toEqual({ sel: '', ns: 0 });
  });

  it('rejects nil and values without a valid selector', () => {
    expect(parseCmComAudioMarkPackValue(null)).toBeNull();
    expect(parseCmComAudioMarkPackValue(undefined)).toBeNull();
    expect(parseCmComAudioMarkPackValue(12)).toBeNull();
    expect(parseCmComAudioMarkPackValue({ ns: 1 })).toBeNull();
    expect(parseCmComAudioMarkPackValue(['bad'])).toBeNull();
  });
});

describe('parseCmComAudioMarkPack', () => {
  it('migrates a legacy pack into the explicit value shape', () => {
    const parsed = parseCmComAudioMarkPack({
      a1b2c3: { 1000: selector, 2000: 'label' },
    });

    expect(parsed).toEqual({
      a1b2c3: {
        1000: { sel: selector, ns: null },
        2000: { sel: 'label', ns: null },
      },
    });
  });

  it('keeps already-packed values untouched', () => {
    const parsed = parseCmComAudioMarkPack({
      a1b2c3: { 1000: { sel: selector, ns: 0 } },
    });

    expect(parsed).toEqual({ a1b2c3: { 1000: { sel: selector, ns: 0 } } });
  });

  it('returns nil for a non-object pack', () => {
    expect(parseCmComAudioMarkPack(null)).toBeNull();
    expect(parseCmComAudioMarkPack('bad')).toBeNull();
  });
});
