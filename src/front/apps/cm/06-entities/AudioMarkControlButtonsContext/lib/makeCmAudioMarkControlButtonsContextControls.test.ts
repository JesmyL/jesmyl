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
  CmComLinei,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerRepeatiZero,
  CmComNewlinerSameiZero,
  CmComOrderWid,
  CmComWidZero,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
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
    samei: CmComNewlinerSameiZero,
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

const run = (outerBoundSlideIds?: Set<CmBroadcastMonolineSlideOrdStrId>) => {
  const calls: { isUnknownMark: boolean }[] = [];
  const baseSlide = makeSlide(22, 1);

  const result = makeCmAudioMarkControlButtonsContextControls({
    com: stubCom,
    comMarks,
    timeSlideDict: {},
    slideIds: new Set(),
    slides: [baseSlide],
    outerBoundSlideIds,
    preTimeAtom: atom(0, 'test:preTime'),
    mapNode: (_node, _time, _selector, isUnknownMark) => {
      calls.push({ isUnknownMark });
      return isUnknownMark ? 'unknown-play-node' : 'play-node';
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
});
