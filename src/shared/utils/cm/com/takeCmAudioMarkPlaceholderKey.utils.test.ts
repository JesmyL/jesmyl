import { describe, expect, it } from 'vitest';
import { CmComLinei, CmComNewlinerRepeati, CmComNewlinerWordi, CmComOrderWid } from 'shared/api';
import { makeCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import {
  takeCmAudioMarkPlaceholderKey,
  takeCmAudioMarkSelectorByPlaceholderKey,
} from './takeCmAudioMarkPlaceholderKey.utils';

const sel = (ordw: number, linei: number, repeati: number, wordi = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    wordi as CmComNewlinerWordi,
  );

describe('takeCmAudioMarkPlaceholderKey', () => {
  it('rounds a selector through the letter-less ovrw key with optional l and w parts', () => {
    const withRepeat = sel(22, 1, 2);
    const withWord = sel(22, 1, 2, 3);

    expect(takeCmAudioMarkPlaceholderKey(withRepeat)).toBe('22l1r2');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22l1r2')).toEqual(withRepeat);
    expect(takeCmAudioMarkPlaceholderKey(withWord)).toBe('22l1r2w3');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22l1r2w3')).toEqual(withWord);
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22l1w3')).toEqual(sel(22, 1, 0, 3));
  });

  it('omits the zero line part entirely', () => {
    expect(takeCmAudioMarkPlaceholderKey(sel(22, 0, 0))).toBe('22');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22')).toEqual(sel(22, 0, 0));
    expect(takeCmAudioMarkPlaceholderKey(sel(22, 0, 2))).toBe('22r2');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22r2')).toEqual(sel(22, 0, 2));
    expect(takeCmAudioMarkPlaceholderKey(sel(22, 0, 0, 4))).toBe('22w4');
    expect(takeCmAudioMarkSelectorByPlaceholderKey('22w4')).toEqual(sel(22, 0, 0, 4));
  });
});
