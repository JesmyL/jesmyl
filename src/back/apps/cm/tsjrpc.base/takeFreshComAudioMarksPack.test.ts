import { describe, expect, it } from 'vitest';
import { CmComWid } from 'shared/api';
import { makeFreshComAudioMarksPack_v1 } from './takeFreshComAudioMarksPack';

const comw = 12 as CmComWid;
const selector = [22, 1, 2];
const pack = { a1b2c3: { '1000.0': selector } };
const storedPack = { a1b2c3: { 1000: selector } };

describe('makeFreshComAudioMarksPack_v1', () => {
  it('returns the stored bare pack', () => {
    expect(makeFreshComAudioMarksPack_v1(comw, { marks: storedPack, m: 55 })).toEqual({
      comw,
      m: 55,
      marks: pack,
    });
  });

  it('flattens wrapped stored marks', () => {
    expect(
      makeFreshComAudioMarksPack_v1(comw, {
        marks: { a1b2c3: { 1000: { sel: selector, ns: 1 } } } as never,
        m: 55,
      }),
    ).toEqual({ comw, m: 55, marks: pack });
  });

  it('keeps the null-marks deletion case', () => {
    expect(makeFreshComAudioMarksPack_v1(comw, { marks: null, m: 55 })).toEqual({
      comw,
      m: 55,
      marks: null,
    });
  });

  it('returns nil without a fresh holder', () => {
    expect(makeFreshComAudioMarksPack_v1(comw, null)).toBeNull();
  });
});
