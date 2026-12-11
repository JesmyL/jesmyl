import { describe, expect, it } from 'vitest';
import { CmComWid } from 'shared/api';
import { parseCmComAudioMarkPack } from 'shared/utils/cm/com/parseCmComAudioMarkPack.utils';
import { makeFreshComAudioMarksPack_v1, makeFreshComAudioMarksPack_v2 } from './takeFreshComAudioMarksPack';

const comw = 12 as CmComWid;
const selector = [22, 1, 2];
const pack = parseCmComAudioMarkPack({ a1b2c3: { 1000: { sel: selector, ns: 1 } } });
if (!pack) throw '';

describe('makeFreshComAudioMarksPack_v1', () => {
  it('returns the stored pack down-converted to bare selectors', () => {
    expect(makeFreshComAudioMarksPack_v1(comw, { marks: pack, m: 55 })).toEqual({
      comw,
      m: 55,
      marks: { a1b2c3: { 1000: selector } },
    });
  });

  it('keeps the legacy null-marks deletion case', () => {
    expect(makeFreshComAudioMarksPack_v1(comw, { marks: null, m: 55 })).toEqual({
      comw,
      m: 55,
      marks: null,
    });
  });
});

describe('makeFreshComAudioMarksPack_v2', () => {
  it('returns the stored pack in the explicit value shape', () => {
    expect(makeFreshComAudioMarksPack_v2(comw, { marks: pack, m: 55 })).toEqual({
      comw,
      m: 55,
      marks: pack,
    });
  });
});

describe('fresh marks pack without a fresh holder', () => {
  it('returns nil for both contracts', () => {
    expect(makeFreshComAudioMarksPack_v1(comw, null)).toBeNull();
    expect(makeFreshComAudioMarksPack_v2(comw, null)).toBeNull();
  });
});
