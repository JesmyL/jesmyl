import { AtomaricLocalStorage, atom, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('$cm/entities/com-audio-player', () => ({
  cmComAudioPlayerIsFromPlayerPageAtom: { set: () => {} },
  cmComAudioPlayerSwitchIsPlay: () => {},
  cmComAudioPlayerUpdateCurrentTime: () => {},
}));

vi.mock('#shared/ui/modal', () => ({ makeToastKOMoodConfig: () => ({}) }));
import {
  CmAudioTail,
  CmComAudioMarkPack,
  CmComAudioMarkPackTime,
  CmComAudioMarkSelector,
  CmComLinei,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerRepeatiZero,
  CmComNewlinerWordiZero,
  CmComOrderWid,
  CmComWidZero,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import {
  CmBroadcastMonolineSlide,
  CmBroadcastMonolineSlideOrdStrId,
  CmBroadcastMonolineSlideSelectorId,
} from 'shared/model/cm/broadcast';
import { makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import {
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { makeCmAudioMarkControlButtonsContextControls } from './makeCmAudioMarkControlButtonsContextControls';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] },
  null,
  null,
  Bool.False,
);

const makeOrd = (ordw: number) => new CmComOrder({ top: { w: ordw as CmComOrderWid }, header: () => '' }, stubCom);

const strId = (ordw: number, linei: number, repeati = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    null,
  );

const makeSlide = (ordw: number, linei: number): CmBroadcastMonolineSlide => {
  const id = strId(ordw, linei);
  const text = `line ${linei}`;

  return {
    _id: id,
    id,
    ids: new Set([id]),
    ord: makeOrd(ordw),
    lines: [text],
    text,
    linei: linei as CmComLinei,
    repeati: CmComNewlinerRepeatiZero,
    wordi: CmComNewlinerWordiZero,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
    minText: makeSymbolFreeUpperCaseSlavicText(text),
  } satisfies CmBroadcastMonolineSlide;
};

const repeatSelector = makeCmBroadcastMonolineSlideOrdLineId(
  22 as CmComOrderWid,
  1 as CmComLinei,
  2 as CmComNewlinerRepeati,
  null,
);

const comMarks: NonNullable<CmComAudioMarkPack[CmAudioTail]> = {};
comMarks[takeCmComAudioMarkPackTimeKey(1000)] = repeatSelector;

const makeMarks = (entries: [number, CmComAudioMarkSelector][]) => {
  const marks: NonNullable<CmComAudioMarkPack[CmAudioTail]> = {};
  entries.forEach(([time, selector]) => {
    marks[takeCmComAudioMarkPackTimeKey(time)] = selector;
  });
  return marks;
};

const run = (
  outerBoundSlideIds?: Set<CmBroadcastMonolineSlideOrdStrId>,
  options: {
    comMarks?: NonNullable<CmComAudioMarkPack[CmAudioTail]>;
    timeSlideDict?: SPRecord<CmComAudioMarkPackTime, CmBroadcastMonolineSlide>;
    slides?: CmBroadcastMonolineSlide[];
  } = {},
) => {
  const calls: { isUnknownMark: boolean; time: number }[] = [];
  const slides = options.slides ?? [makeSlide(22, 1)];
  const baseSlide = slides[0];

  const result = makeCmAudioMarkControlButtonsContextControls({
    com: stubCom,
    comMarks: options.comMarks ?? comMarks,
    timeSlideDict: options.timeSlideDict ?? {},
    slideIds: new Set(),
    slides,
    outerBoundSlideIds,
    preTimeAtom: atom(0, 'test:preTime'),
    mapNode: (_node, time, _selector, isUnknownMark) => {
      calls.push({ isUnknownMark, time });
      return isUnknownMark ? `unknown-${time}` : `play-${time}`;
    },
  });

  return { calls, result, baseSlide };
};

describe('makeCmAudioMarkControlButtonsContextControls other-breakdown marks', () => {
  it('routes an other-breakdown-bound repeat mark through the unknown path', () => {
    const { calls, result, baseSlide } = run(new Set([strId(22, 1, 2)]));

    expect(calls.some(call => call.isUnknownMark)).toBe(true);
    expect(result.idDict[baseSlide.id]).toBeUndefined();
    expect(result.idDict[strId(22, 1, 2)]).toBeUndefined();
    expect(result.afterIdDict.before).toHaveLength(1);
  });

  it('anchors the repeat mark to its base slide without an outer breakdown binding', () => {
    const { calls, result, baseSlide } = run();

    expect(calls.every(call => !call.isUnknownMark)).toBe(true);
    expect(calls).toHaveLength(1);
    expect(result.idDict[baseSlide.id]).toHaveLength(1);
    expect(result.afterIdDict.before).toBeUndefined();
  });

  it('anchors an unknown tuple mark once to the nearest preceding slide-bound mark slide', () => {
    const slideA = makeSlide(22, 1);
    const slideB = makeSlide(22, 2);
    const { result } = run(undefined, {
      comMarks: makeMarks([
        [100, [22, 1] as CmBroadcastMonolineSlideSelectorId],
        [150, [77, 1] as CmBroadcastMonolineSlideSelectorId],
        [200, [22, 2] as CmBroadcastMonolineSlideSelectorId],
      ]),
      slides: [slideA, slideB],
      timeSlideDict: {
        [100 as CmComAudioMarkPackTime]: slideA,
        [200 as CmComAudioMarkPackTime]: slideB,
      },
    });

    expect(result.idDict[77 as CmComOrderWid]).toHaveLength(1);
    expect(result.afterIdDict[slideA.id]).toEqual(['unknown-150']);
    expect(result.afterIdDict[slideB.id]).toBeUndefined();
    expect(result.afterIdDict.before).toBeUndefined();
    expect(Object.values(result.afterIdDict).flat()).toEqual(['unknown-150']);
  });

  it('anchors a text mark after a dead-selector tuple once via the time rule', () => {
    const slide = makeSlide(22, 1);
    const { result } = run(undefined, {
      comMarks: makeMarks([
        [100, [22, 1] as CmBroadcastMonolineSlideSelectorId],
        [150, [22, 1, 1, 777] as CmBroadcastMonolineSlideSelectorId],
        [200, 'Текстовая метка'],
      ]),
      slides: [slide],
      timeSlideDict: { [100 as CmComAudioMarkPackTime]: slide },
    });

    expect(result.afterIdDict[slide.id]).toEqual(['unknown-150', 'play-200']);
    expect(result.afterIdDict[22 as CmComOrderWid]).toEqual(['play-200']);
    expect(result.afterIdDict.before).toBeUndefined();
  });

  it('sends marks earlier than every slide-bound mark to the before zone', () => {
    const slide = makeSlide(22, 1);
    const { result } = run(undefined, {
      comMarks: makeMarks([
        [10, 'Ранняя метка'],
        [20, [77, 1] as CmBroadcastMonolineSlideSelectorId],
        [100, [22, 1] as CmBroadcastMonolineSlideSelectorId],
      ]),
      slides: [slide],
      timeSlideDict: { [100 as CmComAudioMarkPackTime]: slide },
    });

    expect(result.afterIdDict.before).toEqual(['play-10', 'unknown-20']);
    expect(result.afterIdDict[slide.id]).toBeUndefined();
    expect(result.idDict[77 as CmComOrderWid]).toEqual(['play-20']);
  });

  it('anchors a text mark placed exactly at a slide-bound time to that slide', () => {
    const slide = makeSlide(22, 1);
    const { result } = run(undefined, {
      comMarks: makeMarks([[100, 'Текстовая метка']]),
      slides: [slide],
      timeSlideDict: { [100 as CmComAudioMarkPackTime]: slide },
    });

    expect(result.afterIdDict[slide.id]).toEqual(['play-100']);
    expect(result.afterIdDict.before).toBeUndefined();
  });

  it('keeps an early text mark after a dead tuple only under the raw ord key', () => {
    const slide = makeSlide(22, 1);
    const { result } = run(undefined, {
      comMarks: makeMarks([
        [10, [77, 1, 1, 777] as CmBroadcastMonolineSlideSelectorId],
        [20, 'Ранняя текстовая метка'],
        [100, [22, 1] as CmBroadcastMonolineSlideSelectorId],
      ]),
      slides: [slide],
      timeSlideDict: { [100 as CmComAudioMarkPackTime]: slide },
    });

    expect(result.afterIdDict[77 as CmComOrderWid]).toEqual(['play-20']);
    expect(result.afterIdDict.before).toEqual(['unknown-10']);
    expect(result.afterIdDict[slide.id]).toBeUndefined();
  });

  it('keeps a known tuple mark on its slide and in the raw selector playback entry', () => {
    const slide = makeSlide(22, 1);
    const { result } = run(undefined, {
      comMarks: makeMarks([[100, [22, 1] as CmBroadcastMonolineSlideSelectorId]]),
      slides: [slide],
      timeSlideDict: { [100 as CmComAudioMarkPackTime]: slide },
    });

    expect(result.idDict[slide.id]).toEqual(['play-100']);
    expect(result.idDict[22 as CmComOrderWid]).toEqual(['play-100']);
    expect(result.afterIdDict.before).toBeUndefined();
    expect(Object.values(result.afterIdDict).flat()).toEqual([]);
  });
});
