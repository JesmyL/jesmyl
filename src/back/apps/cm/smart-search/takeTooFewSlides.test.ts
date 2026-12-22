import { describe, expect, it } from 'vitest';
import {
  CmAudioSrc,
  CmComLinei,
  CmComNewlinerRepeati,
  CmComNewlinerWordi,
  CmComOrderWid,
  IExportableCom,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import {
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmAudioMarkPlaceholderKey } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderKey.utils';
import { takeSlideMarkStateCountByStrId } from 'shared/utils/cm/com/takeSlideMarkStateCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { takeTooFewSlidesBothResult } from './takeTooFewSlidesBothResult';
import { takeTooFewSlidesOneResult } from './takeTooFewSlidesOneResult';
import { takeTooFewSlidesPhantomMergedSlides } from './takeTooFewSlidesPhantomMergedSlides';
import { takeTupleMarksCount } from './takeTupleMarksCount';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.Enter]: 'Вступление',
    [CmComBlockKindKey.One]: 'Куплет',
    [CmComBlockKindKey.Final]: 'Финал',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const trackSrc = '12f' as CmAudioSrc;

const sel = (ordw: number, linei: number, repeati = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    0 as CmComNewlinerWordi,
  );

const strId = (ordw: number, linei: number, repeati = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    0 as CmComNewlinerWordi,
  );

const makeComRow = (am: unknown, amp?: unknown) =>
  ({
    w: 1700000000001,
    m: 1,
    n: 'Тест',
    l: Langi.Ru,
    t: ['первая\nвторая\nтретья', 'сингл строка'],
    c: [],
    o: [
      { w: 22, k: CmComBlockKindKey.One, t: 0 },
      { w: 30, k: CmComBlockKindKey.One, t: 1 },
    ],
    nl: [{ 22: '-1 -1 -1' }, { 22: '-1 -1 -1' }],
    al: [trackSrc],
    am,
    amp,
  }) as unknown as IExportableCom;

const baseMarks = { '0': sel(22, 1, 2), '10': [30], '20': [30], '30': [30] };

const ampKeys = (...selectors: ReturnType<typeof sel>[]) => selectors.map(takeCmAudioMarkPlaceholderKey);

const deficientIds = (comRow: IExportableCom) => {
  const com = new CmCom(comRow, null, null, Bool.False);
  const slides = com.makeExpandSlides([comRow.nl?.[0] != null ? 0 : 1], true, undefined, com.makeExpandLines(null));
  const countByStrId = takeSlideMarkStateCountByStrId(comRow.am, comRow.amp);
  const mergedSlides = takeTooFewSlidesPhantomMergedSlides(comRow, slides);

  return takeTimemarkGroupMarkStateSets(mergedSlides, countByStrId).deficientIds;
};

describe('takeTooFewSlides phantom deficiency', () => {
  it('matches a partially marked phantom level via its deficient phantom siblings', () => {
    const comRow = makeComRow({ '12f': baseMarks });

    expect(takeTupleMarksCount(comRow.am?.[trackSrc])).toBeGreaterThanOrEqual(3);
    expect(deficientIds(comRow)).toEqual(new Set([strId(22, 0, 2), strId(22, 2, 2)]));
    expect(takeTooFewSlidesOneResult(comRow)).toEqual({ mismatchi: -1, isMatch: true });
    expect(takeTooFewSlidesBothResult(comRow)).toEqual({ slidesCount: 5, isMatch: true });
  });

  it('raises the phantom level maximum via placeholders and flags the mark holder below it', () => {
    const oneCoveredRow = makeComRow({ '12f': baseMarks }, { '12f': ampKeys(sel(22, 0, 2), sel(22, 0, 2)) });

    expect(deficientIds(oneCoveredRow)).toEqual(new Set([strId(22, 1, 2), strId(22, 2, 2)]));
    expect(takeTooFewSlidesOneResult(oneCoveredRow)).toEqual({ mismatchi: -1, isMatch: true });
    expect(takeTooFewSlidesBothResult(oneCoveredRow)).toEqual({ slidesCount: 5, isMatch: true });

    const allCoveredRow = makeComRow({ '12f': baseMarks }, { '12f': ampKeys(sel(22, 0, 2), sel(22, 2, 2)) });

    expect(deficientIds(allCoveredRow)).toEqual(new Set());
    expect(takeTooFewSlidesOneResult(allCoveredRow)).toEqual({ mismatchi: -1, isMatch: false });
    expect(takeTooFewSlidesBothResult(allCoveredRow)).toEqual({ slidesCount: 5, isMatch: false });

    const raisedAllRow = makeComRow(
      { '12f': baseMarks },
      { '12f': ampKeys(sel(22, 0, 2), sel(22, 0, 2), sel(22, 2, 2), sel(22, 2, 2)) },
    );

    expect(deficientIds(raisedAllRow)).toEqual(new Set([strId(22, 1, 2)]));
    expect(takeTooFewSlidesOneResult(raisedAllRow)).toEqual({ mismatchi: -1, isMatch: true });
    expect(takeTooFewSlidesBothResult(raisedAllRow)).toEqual({ slidesCount: 5, isMatch: true });
  });

  it('does not match when every phantom slide of the level carries a tuple mark', () => {
    const comRow = makeComRow({
      '12f': {
        ...baseMarks,
        '40': sel(22, 0, 2),
        '50': sel(22, 2, 2),
      },
    });

    expect(takeTupleMarksCount(comRow.am?.[trackSrc])).toBeGreaterThanOrEqual(3);
    expect(deficientIds(comRow)).toEqual(new Set());
    expect(takeTooFewSlidesOneResult(comRow)).toEqual({ mismatchi: -1, isMatch: false });
    expect(takeTooFewSlidesBothResult(comRow)).toEqual({ slidesCount: 5, isMatch: false });
  });
});
