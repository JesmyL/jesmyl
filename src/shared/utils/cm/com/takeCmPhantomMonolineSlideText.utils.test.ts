import { describe, expect, it } from 'vitest';
import {
  CmComLinei,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerSamei,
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
import { takeCmPhantomMonolineSlideText } from './takeCmPhantomMonolineSlideText.utils';

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] },
  null,
  null,
  Bool.False,
);

const makeOrd = (wid: number) => new CmComOrder({ top: { w: wid as CmComOrderWid }, header: () => '' }, stubCom);

const sel = (ordw: number, linei: number, repeati: number, samei = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    samei as CmComNewlinerSamei,
  );

const strId = (ordw: number, linei: number, repeati: number, samei = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    samei as CmComNewlinerSamei,
  );

const makeSlide = (
  ordw: number,
  linei = 0,
  repeati = 0,
  text = `line ${linei}`,
  extraIds: CmBroadcastMonolineSlideOrdStrId[] = [],
  samei = 0,
): CmBroadcastMonolineSlide => {
  const id = strId(ordw, linei, repeati, samei);

  return {
    _id: strId(ordw, linei, repeati),
    id,
    ids: new Set([id, ...extraIds]),
    ord: makeOrd(ordw),
    lines: [text],
    text,
    linei: linei as CmComLinei,
    repeati: repeati as CmComNewlinerRepeati,
    samei: samei as CmComNewlinerSamei,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
  };
};

describe('takeCmPhantomMonolineSlideText', () => {
  it('returns the base line text for a phantom repeat mark', () => {
    expect(takeCmPhantomMonolineSlideText([makeSlide(22, 1, 0, 'line one')], sel(22, 1, 2))).toBe('line one');
  });

  it('returns null when a real slide binds the repeat selector', () => {
    expect(takeCmPhantomMonolineSlideText([makeSlide(22, 1), makeSlide(22, 1, 2)], sel(22, 1, 2))).toBeNull();
  });

  it('returns null when an ids member binds the repeat selector', () => {
    expect(takeCmPhantomMonolineSlideText([makeSlide(22, 1, 0, 'line', [strId(22, 1, 2)])], sel(22, 1, 2))).toBeNull();
  });

  it('returns null without a target line', () => {
    expect(takeCmPhantomMonolineSlideText([makeSlide(22, 2)], sel(22, 1, 2))).toBeNull();
  });

  it('returns null for a zero repeat selector', () => {
    expect(takeCmPhantomMonolineSlideText([makeSlide(22, 1)], sel(22, 1, 0))).toBeNull();
  });

  it('keeps the samei of the phantom text base', () => {
    expect(takeCmPhantomMonolineSlideText([makeSlide(22, 1, 0, 'same line', [], 1)], sel(22, 1, 2, 1))).toBe(
      'same line',
    );
  });
});
