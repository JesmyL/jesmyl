import { describe, expect, it } from 'vitest';
import {
  CmComLinei,
  CmComLineiNe,
  CmComLineiZero,
  CmComMod,
  CmComNewlinerRepeatiZero,
  CmComNewlinerWordiZero,
  CmComOrderWid,
  CmComOrderWidNever,
  CmComOrderWidZero,
  CmComWidZero,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import {
  takeCmBroadcastMonolineSlideBoundIds,
  takeCmBroadcastMonolineSlideByStrId,
} from './takeCmBroadcastMonolineSlideByStrId.utils';

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] },
  null,
  null,
  Bool.False,
);
const stubOrd = new CmComOrder({ top: { w: CmComOrderWidZero }, header: () => '' }, stubCom);

const makeSlide = (
  id: CmBroadcastMonolineSlideOrdStrId,
  extraIds: CmBroadcastMonolineSlideOrdStrId[] = [],
): CmBroadcastMonolineSlide => ({
  _id: id,
  id,
  ids: new Set([id, ...extraIds]),
  ord: stubOrd,
  lines: [],
  text: '',
  linei: CmComLineiZero,
  repeati: CmComNewlinerRepeatiZero,
  wordi: CmComNewlinerWordiZero,
  fromLinei: CmComLineiZero,
  toLinei: CmComLineiZero,
});

const makeStrId = (ordw: CmComOrderWid, linei: CmComLinei) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(ordw, linei, CmComNewlinerRepeatiZero, CmComNewlinerWordiZero);

const idA = makeStrId(CmComOrderWidZero, CmComLineiZero);
const idB = makeStrId(CmComOrderWidNever, CmComLineiZero);
const idX = makeStrId(CmComOrderWidZero, CmComLineiNe);
const idZ = makeStrId(CmComOrderWidNever, CmComLineiNe);

describe('takeCmBroadcastMonolineSlideByStrId', () => {
  it('finds a slide by its exact id', () => {
    expect(takeCmBroadcastMonolineSlideByStrId([makeSlide(idA)], idA)?.id).toBe(idA);
  });

  it('finds a slide by an ids member', () => {
    expect(takeCmBroadcastMonolineSlideByStrId([makeSlide(idA, [idB])], idB)?.id).toBe(idA);
  });

  it('prefers the slide whose primary id matches over an earlier slide ids member', () => {
    const slides = [makeSlide(idA, [idX]), makeSlide(idX), makeSlide(idB, [idX])];

    expect(takeCmBroadcastMonolineSlideByStrId(slides, idX)?.id).toBe(idX);
  });

  it('falls back to the first slide sharing an ids member when no primary id matches', () => {
    const slides = [makeSlide(idA, [idZ]), makeSlide(idB, [idZ])];

    expect(takeCmBroadcastMonolineSlideByStrId(slides, idZ)?.id).toBe(idA);
  });

  it('returns null when no slide is bound', () => {
    expect(takeCmBroadcastMonolineSlideByStrId([makeSlide(idA)], idZ)).toBeNull();
  });

  it('returns null for nil slides', () => {
    expect(takeCmBroadcastMonolineSlideByStrId(null, idA)).toBeNull();
  });
});

describe('takeCmBroadcastMonolineSlideBoundIds', () => {
  it('collects slide ids together with their ids members', () => {
    expect(takeCmBroadcastMonolineSlideBoundIds([makeSlide(idA, [idB]), makeSlide(idX)])).toEqual(
      new Set([idA, idB, idX]),
    );
  });

  it('returns an empty set for nil slides', () => {
    expect(takeCmBroadcastMonolineSlideBoundIds(null)).toEqual(new Set());
  });
});
