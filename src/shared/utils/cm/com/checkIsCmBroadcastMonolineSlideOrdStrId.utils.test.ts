import { describe, expect, it } from 'vitest';
import {
  checkIsCmBroadcastMonolineSlideOrdStrId,
  makeCmBroadcastMonolineSlideOrdPersistedStrId,
  parseCmBroadcastMonolineSlideOrdAnyStrId,
  parseCmBroadcastMonolineSlideOrdPersistedStrId,
} from './checkIsCmBroadcastMonolineSlideOrdStrId.utils';

describe('checkIsCmBroadcastMonolineSlideOrdStrId', () => {
  it('accepts zero-omitted olrw runtime ids', () => {
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o1')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o5.06r1')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o5.06w2')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o5.06r1w2')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o5.06l1r1')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o5.06l1r1w2')).toBe(true);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o-1.5l-2')).toBe(true);
  });

  it('rejects old, persisted and malformed ids', () => {
    expect(checkIsCmBroadcastMonolineSlideOrdStrId(null)).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId(7)).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('w1l0')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('1l0')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04l')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04.1')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04l0.5')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04r1.5')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04w')).toBe(false);
    expect(checkIsCmBroadcastMonolineSlideOrdStrId('o6.04x')).toBe(false);
  });

  it('rounds runtime ids through letter-less persisted keys', () => {
    expect(makeCmBroadcastMonolineSlideOrdPersistedStrId('o5l2r1w3' as never)).toBe('5l2r1w3');
    expect(makeCmBroadcastMonolineSlideOrdPersistedStrId('o5' as never)).toBe('5');
    expect(parseCmBroadcastMonolineSlideOrdPersistedStrId('5l2w3')).toBe('o5l2w3');
    expect(parseCmBroadcastMonolineSlideOrdPersistedStrId('5')).toBe('o5');
    expect(parseCmBroadcastMonolineSlideOrdPersistedStrId('x')).toBeNull();
    expect(parseCmBroadcastMonolineSlideOrdAnyStrId('o5')).toBe('o5');
    expect(parseCmBroadcastMonolineSlideOrdAnyStrId('5')).toBe('o5');
  });
});
