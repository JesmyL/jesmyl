import { describe, expect, it } from 'vitest';
import { CmComLineiZero, CmComNewlinerRepeatiZero, CmComNewlinerWordiZero, CmComOrderWid } from 'shared/api';
import {
  convertCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from './makeCmBroadcastMonolineSlideOrdId';

const ordw = 5 as CmComOrderWid;

describe('makeCmBroadcastMonolineSlideOrdLineStrId', () => {
  it('uses the olrw letters and omits zero line, repeat and word parts', () => {
    expect(makeCmBroadcastMonolineSlideOrdLineStrId(ordw, CmComLineiZero, null, null)).toBe('o5');
    expect(makeCmBroadcastMonolineSlideOrdLineStrId(ordw, 0 as never, CmComNewlinerRepeatiZero, null)).toBe('o5');
    expect(makeCmBroadcastMonolineSlideOrdLineStrId(ordw, 0 as never, null, 3 as never)).toBe('o5w3');
    expect(makeCmBroadcastMonolineSlideOrdLineStrId(ordw, 2 as never, null, null)).toBe('o5l2');
    expect(makeCmBroadcastMonolineSlideOrdLineStrId(ordw, 2 as never, 1 as never, 3 as never)).toBe('o5l2r1w3');
  });

  it('keeps tuple zeros positional while the string form omits them', () => {
    const selector = makeCmBroadcastMonolineSlideOrdLineId(ordw, CmComLineiZero, null, 3 as never);

    expect(selector).toEqual([5, 0, 0, 3]);
    expect(convertCmBroadcastMonolineSlideOrdLineId(selector)).toBe('o5w3');
    expect(convertCmBroadcastMonolineSlideOrdLineId([ordw])).toBe('o5');
    expect(convertCmBroadcastMonolineSlideOrdLineId([ordw, 2 as never])).toBe('o5l2');
    expect(makeCmBroadcastMonolineSlideOrdLineId(ordw, CmComLineiZero, null, CmComNewlinerWordiZero)).toEqual([ordw]);
  });
});
