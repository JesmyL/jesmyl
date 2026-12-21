import { describe, expect, it } from 'vitest';
import { checkIsCmBroadcastMonolineSlideOrdStrId } from './checkIsCmBroadcastMonolineSlideOrdStrId.utils';

describe('checkIsCmBroadcastMonolineSlideOrdStrId', () => {
  it('accepts integer and fractional anchor-family wids', () => {
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w1l0')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04l0')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w5.06l0r1')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w5.06l1r1')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w5.06l1r1s2')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w-1.5l-2')).toBe(true);
  });

  it('rejects malformed ids', () => {
    expect(checkIsCmBroadcastMonolineSlideOrdStrId(null)).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId(7)).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04l')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.l0')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w.04l0')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04.1l0')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04l0.5')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04l0r1.5')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04l0s')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w6.04l0x')).toBe(false);
  });
});
