import { describe, expect, it } from 'vitest';
import { CmComLinei, CmComNewlinerRepeati, CmComNewlinerSamei, CmComOrderWid } from 'shared/api';
import { makeCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import {
  takeCmAudioMarkPlaceholderKey,
  takeCmAudioMarkSelectorByPlaceholderKey,
} from './takeCmAudioMarkPlaceholderKey.utils';

const sel = (ordw: number, linei: number, repeati: number, samei = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    samei as CmComNewlinerSamei,
  );

describe('takeCmAudioMarkPlaceholderKey', () => {
  it('rounds a phantom selector with r and s parts through the placeholder key', () => {
    const withRepeat = sel(22, 1, 2);
    const withSame = sel(22, 1, 2, 3);

    expect(takeCmAudioMarkPlaceholderKey(withRepeat)).toBe('22l1r2');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22l1r2')).toEqual(withRepeat);
    expect(takeCmAudioMarkPlaceholderKey(withSame)).toBe('22l1r2s3');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22l1r2s3')).toEqual(withSame);
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22l1s3')).toEqual(sel(22, 1, 0, 3));
  });
});
