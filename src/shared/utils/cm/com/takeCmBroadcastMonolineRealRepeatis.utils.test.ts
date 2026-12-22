import { describe, expect, it } from 'vitest';
import {
  CmComLinei,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerWordi,
  CmComOrderWid,
  CmComWidZero,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import {
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmBroadcastMonolineRealRepeatis } from './takeCmBroadcastMonolineRealRepeatis.utils';

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] },
  null,
  null,
  Bool.False,
);

const makeOrd = (wid: number) => new CmComOrder({ top: { w: wid as CmComOrderWid }, header: () => '' }, stubCom);

const sel = (ordw: number, linei: number, repeati: number, wordi = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    wordi as CmComNewlinerWordi,
  );

const ordOnlySel = (ordw: number) => sel(ordw, 0, 0);

const strId = (ordw: number, linei: number, repeati: number, wordi = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    wordi as CmComNewlinerWordi,
  );

const makeSlide = (
  ordw: number,
  linei = 0,
  repeati = 0,
  extraIds: CmBroadcastMonolineSlideOrdStrId[] = [],
  wordi = 0,
): CmBroadcastMonolineSlide => {
  const id = strId(ordw, linei, repeati, wordi);

  return {
    _id: strId(ordw, linei, repeati),
    id,
    ids: new Set([id, ...extraIds]),
    ord: makeOrd(ordw),
    lines: [],
    text: '',
    linei: linei as CmComLinei,
    repeati: repeati as CmComNewlinerRepeati,
    wordi: wordi as CmComNewlinerWordi,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
  };
};

const realLevels = (slides: CmBroadcastMonolineSlide[], selector = sel(22, 1, 2)) => [
  ...takeCmBroadcastMonolineRealRepeatis(slides, selector),
];

describe('takeCmBroadcastMonolineRealRepeatis', () => {
  it('collects repeat levels backed by real slides of the marked line', () => {
    expect(realLevels([makeSlide(22, 1, 1), makeSlide(22, 1, 3)])).toEqual([1, 3]);
  });

  it('counts a level bound through an ids member', () => {
    expect(realLevels([makeSlide(22, 1, 0, [strId(22, 1, 2)])])).toEqual([2]);
  });

  it('ignores repeats of other lines and other wordi values', () => {
    expect(realLevels([makeSlide(22, 2, 1), makeSlide(22, 1, 0, [], 1)])).toEqual([]);
  });

  it('preserves wordi when resolving a repeat level', () => {
    const slides = [makeSlide(22, 1, 1, [], 1)];

    expect(realLevels(slides, sel(22, 1, 2, 1))).toEqual([1]);
    expect(realLevels(slides, sel(22, 1, 2))).toEqual([]);
  });

  it('resolves repeats of the first line for a collapsed [ordw] selector', () => {
    const slides = [makeSlide(22, 0, 1), makeSlide(22, 0, 3), makeSlide(22, 1, 2)];
    const levels = realLevels(slides, ordOnlySel(22));

    expect(levels).toEqual([1, 3]);
    expect(levels).not.toContain(2);
  });

  it('never marks the zero repeat as real', () => {
    expect(realLevels([makeSlide(22, 1)])).toEqual([]);
  });
});
