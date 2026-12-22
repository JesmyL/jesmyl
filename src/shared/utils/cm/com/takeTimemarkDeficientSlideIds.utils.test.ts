import { describe, expect, it } from 'vitest';
import {
  CmComAudioMarkPack,
  CmComLinei,
  CmComNewlinerRepeati,
  CmComNewlinerWordi,
  CmComOrderWid,
  CmComOrderWidNever,
} from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import {
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import { takeCmOrderFamilyRootWid } from './takeCmOrderFamilyRootWid.utils';
import { takeSlideMarkCountByStrId } from './takeSlideMarkCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from './takeTimemarkDeficientSlideIds.utils';

const sel = (ordw: number, linei: number, repeati: number, wordi = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    wordi as CmComNewlinerWordi,
  );

const strId = (ordw: number, linei: number, repeati = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    0 as CmComNewlinerWordi,
  );

const marksPack = (marks: Record<string | number, unknown>): CmComAudioMarkPack =>
  ({
    a1b2c3: Object.fromEntries(
      Object.entries(marks).map(([time, value]) => [takeCmComAudioMarkPackTimeKey(time), value]),
    ),
  }) as never;

const makeSlide = (
  ordw: number,
  linei: number,
  texti: number | nil = 0,
  repeati = 0,
  leadOrdw?: number,
  extraIds: CmBroadcastMonolineSlideOrdStrId[] = [],
): CmBroadcastMonolineSlide => {
  const id = strId(ordw, linei, repeati);

  return {
    _id: id,
    id,
    ids: new Set([id, ...extraIds]),
    ord: {
      wid: ordw as CmComOrderWid,
      texti,
      me: leadOrdw == null ? undefined : { leadOrd: { wid: leadOrdw as CmComOrderWid } },
    },
    lines: [id],
    text: id,
    linei: linei as CmComLinei,
    repeati: repeati as CmComNewlinerRepeati,
    wordi: 0 as CmComNewlinerWordi,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
  } as never;
};

const markStateSets = (slides: CmBroadcastMonolineSlide[], pack: CmComAudioMarkPack | nil) =>
  takeTimemarkGroupMarkStateSets(slides, takeSlideMarkCountByStrId(pack));

const deficient = (slides: CmBroadcastMonolineSlide[], pack: CmComAudioMarkPack | nil) =>
  markStateSets(slides, pack).deficientIds;

describe('takeCmOrderFamilyRootWid', () => {
  it('resolves a lead ord for inherited orders and the own wid for roots', () => {
    expect(takeCmOrderFamilyRootWid(makeSlide(11, 0).ord)).toBe(11);
    expect(takeCmOrderFamilyRootWid(makeSlide(11.1, 0, 0, 0, 11).ord)).toBe(11);
  });
});

describe('takeTimemarkGroupMarkStateSets', () => {
  it('joins an anchor with its anchor-inherit into one family', () => {
    const slides = [makeSlide(7, 0, 1), makeSlide(7.1, 0, 2, 0, 7)];
    const pack = marksPack({ 1000: sel(7.1, 0, 0) });

    expect(deficient(slides, pack)).toEqual(new Set([strId(7, 0)]));
  });

  it('joins an anchor with its anchor-inherit w11 family', () => {
    const slides = [makeSlide(11, 0, 1), makeSlide(11.1, 0, 2, 0, 11)];
    const pack = marksPack({ 1000: sel(11.1, 0, 0) });

    expect(deficient(slides, pack)).toEqual(new Set([strId(11, 0)]));
  });

  it('isolates the repetitions of the live w7 anchor family', () => {
    const slides = [
      makeSlide(7, 0, 1),
      makeSlide(7, 1, 1),
      makeSlide(7.1, 0, 0, 0, 7),
      makeSlide(7, 0, 1, 1),
      makeSlide(7, 1, 1, 1),
    ];
    const pack = marksPack({ 1000: sel(7, 0, 1), 2000: sel(7, 1, 1) });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('joins a plain ord with its inherit-ord into one family', () => {
    const slides = [makeSlide(1, 0, 1), makeSlide(10, 0, 2, 0, 1)];
    const pack = marksPack({ 1000: sel(10, 0, 0) });

    expect(deficient(slides, pack)).toEqual(new Set([strId(1, 0)]));
  });

  it('keeps two plain ords sharing one text index in different families', () => {
    const slides = [makeSlide(9, 0, 1), makeSlide(1, 0, 1)];
    const pack = marksPack({ 1000: sel(9, 0, 0) });

    expect(deficient(slides, pack)).toEqual(new Set());
  });

  it('keeps an unmarked repetition clean when its sibling repetition is marked', () => {
    const slides = [makeSlide(1, 0, 1, 0), makeSlide(1, 0, 1, 1), makeSlide(1, 1, 1, 1)];
    const pack = marksPack({ 1000: sel(1, 0, 0) });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('flags an unmarked sibling inside a marked repetition', () => {
    const slides = [makeSlide(1, 0, 1, 0), makeSlide(1, 0, 1, 1), makeSlide(1, 1, 1, 1)];
    const pack = marksPack({ 1000: sel(1, 0, 0), 2000: sel(1, 0, 1) });

    expect(deficient(slides, pack)).toEqual(new Set([strId(1, 1, 1)]));
  });

  it('excludes chorded slides', () => {
    const slides = [makeSlide(8, 0, null, 0, undefined, [strId(8, 1)]), makeSlide(8, 2, null)];
    const pack = marksPack({ 1000: sel(8, 1, 0) });

    expect(deficient(slides, pack)).toEqual(new Set());
  });

  it('skips the synthetic never order', () => {
    const never = CmComOrderWidNever as number;
    const slides = [makeSlide(never, 0, 1, 0, undefined, [strId(never, 1)]), makeSlide(never, 2, 1)];
    const pack = marksPack({ 1000: sel(never, 1, 0) });

    expect(deficient(slides, pack)).toEqual(new Set());
  });

  it('ignores marks placed on sibling ids of a slide', () => {
    const slides = [makeSlide(22, 0, 1, 0, undefined, [strId(22, 1)]), makeSlide(22, 2, 1)];
    const pack = marksPack({ 1000: sel(22, 1, 0) });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('keeps overlapping-ids slides with one own mark each clean', () => {
    const slides = [
      makeSlide(22, 0, 1),
      makeSlide(22, 1, 1),
      makeSlide(22, 2, 1),
      makeSlide(22, 3, 1, 0, undefined, [strId(22, 4)]),
      makeSlide(22, 4, 1, 0, undefined, [strId(22, 3)]),
    ];
    const pack = marksPack({
      1000: sel(22, 0, 0),
      2000: sel(22, 1, 0),
      3000: sel(22, 2, 0),
      4000: sel(22, 3, 0),
      5000: sel(22, 4, 0),
    });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('flags only slides below the family maximum', () => {
    const slides = [
      makeSlide(22, 0, 1, 0, undefined, [strId(22, 1)]),
      makeSlide(22, 2, 1),
      makeSlide(22, 3, 1, 0, undefined, [strId(22, 4)]),
    ];
    const pack = marksPack({ 1000: sel(22, 0, 0), 2000: sel(22, 1, 0), 3000: sel(22, 3, 0), 4000: sel(22, 4, 0) });

    expect(deficient(slides, pack)).toEqual(new Set([strId(22, 2)]));
  });

  it('returns the complete max-count members of a deficient group', () => {
    const slides = [
      makeSlide(22, 0, 1, 0, undefined, [strId(22, 1)]),
      makeSlide(22, 2, 1),
      makeSlide(22, 3, 1, 0, undefined, [strId(22, 4)]),
    ];
    const pack = marksPack({ 1000: sel(22, 0, 0), 2000: sel(22, 1, 0), 3000: sel(22, 3, 0), 4000: sel(22, 4, 0) });

    expect(markStateSets(slides, pack).completeIds).toEqual(new Set([strId(22, 0), strId(22, 3)]));
  });

  it('returns empty sets for a clean group with equal counts', () => {
    const slides = [makeSlide(30, 0, 1), makeSlide(30, 1, 1), makeSlide(30, 2, 1)];
    const pack = marksPack({ 1000: sel(30, 0, 0), 2000: sel(30, 1, 0), 3000: sel(30, 2, 0) });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('returns empty sets for singleton groups', () => {
    const slides = [makeSlide(40, 0, 1), makeSlide(41, 0, 1)];
    const pack = marksPack({ 1000: sel(40, 0, 0) });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('boosts the owning slide when a separate mark-only maximum is passed explicitly', () => {
    const slides = [makeSlide(22, 0, 1), makeSlide(22, 1, 1), makeSlide(22, 2, 1)];
    const markCounts = { [strId(22, 0)]: 1, [strId(22, 1)]: 1 };
    const boostedCounts = { ...markCounts, [strId(22, 2)]: 2 };

    expect(takeTimemarkGroupMarkStateSets(slides, boostedCounts, markCounts)).toEqual({
      deficientIds: new Set(),
      completeIds: new Set(),
    });
  });

  it('keeps a boosted slide deficient while it stays below the mark maximum', () => {
    const slides = [makeSlide(22, 0, 1), makeSlide(22, 1, 1), makeSlide(22, 2, 1)];
    const markCounts = { [strId(22, 0)]: 3, [strId(22, 1)]: 1 };
    const boostedCounts = { ...markCounts, [strId(22, 2)]: 1 };

    expect(takeTimemarkGroupMarkStateSets(slides, boostedCounts, markCounts)).toEqual({
      deficientIds: new Set([strId(22, 1), strId(22, 2)]),
      completeIds: new Set([strId(22, 0)]),
    });
  });

  it('keeps repeat levels of one family in separate groups', () => {
    const slides = [makeSlide(1, 0, 1, 0), makeSlide(1, 1, 1, 0), makeSlide(1, 0, 1, 1), makeSlide(1, 1, 1, 1)];
    const pack = marksPack({ 1000: sel(1, 0, 0), 2000: sel(1, 1, 0) });

    expect(markStateSets(slides, pack)).toEqual({ deficientIds: new Set(), completeIds: new Set() });
  });

  it('flags sibling phantom slides while the initiating phantom is complete', () => {
    const slides = [makeSlide(22, 0, 1, 2), makeSlide(22, 1, 1, 2), makeSlide(22, 2, 1, 2)];
    const pack = marksPack({ 1000: sel(22, 0, 2) });

    expect(markStateSets(slides, pack)).toEqual({
      deficientIds: new Set([strId(22, 1, 2), strId(22, 2, 2)]),
      completeIds: new Set([strId(22, 0, 2)]),
    });
  });

  it('lifts a phantom sibling with a placeholder when an explicit mark-only group maximum is passed', () => {
    const slides = [makeSlide(22, 0, 1, 2), makeSlide(22, 1, 1, 2), makeSlide(22, 2, 1, 2)];
    const markCounts = { [strId(22, 0, 2)]: 1 };
    const boostedCounts = { ...markCounts, [strId(22, 1, 2)]: 1 };

    expect(takeTimemarkGroupMarkStateSets(slides, boostedCounts, markCounts)).toEqual({
      deficientIds: new Set([strId(22, 2, 2)]),
      completeIds: new Set([strId(22, 0, 2), strId(22, 1, 2)]),
    });
  });

  it('keeps the phantom group maximum mark-only when it is passed explicitly', () => {
    const slides = [makeSlide(22, 0, 1, 2), makeSlide(22, 1, 1, 2), makeSlide(22, 2, 1, 2)];
    const markCounts = { [strId(22, 0, 2)]: 1 };
    const boostedCounts = { ...markCounts, [strId(22, 1, 2)]: 2 };

    expect(takeTimemarkGroupMarkStateSets(slides, boostedCounts, markCounts)).toEqual({
      deficientIds: new Set([strId(22, 2, 2)]),
      completeIds: new Set([strId(22, 0, 2)]),
    });
  });
});
