import { AtomaricLocalStorage, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';
import { describe, expect, it } from 'vitest';
import {
  CmComLinei,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerSamei,
  CmComOrderWid,
  CmComTextReplacementScope,
  IExportableCom,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeFlatCmComAudioMarkPack } from 'shared/utils/cm/com/takeFlatCmComAudioMarkPack.utils';
import { takeCmEditorTabComAudioMarksMarkedCounts } from './takeCmEditorTabComAudioMarksMarkedCounts.utils';
import { takeCmEditorTabComAudioMarksMissingSlideIds } from './takeCmEditorTabComAudioMarksMissingSlideIds.utils';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

const realComJson = {
  w: 1610443752890,
  n: 'Ангелы в небе Господа славят',
  d: 4,
  nl: [{ '0': '4 35 -13 35', '2': '4 4 -14 3', '4': '5 4 -14 3', '6': '3 4', '9': '3 3' }],
  al: ['24f'],
  t: [
    'ангелы в Небе Господа славят,\nславу, достойную Богу, поют, Богу поют:\nвечная слава, вечная слава,\nвечная слава, слава Христу! слава Христу!',
    'вечная слава, вечная слава,\nвечная слава, слава Христу!',
    'слава Христу!',
    'хочется с ангельским пением слиться\nв хоре искупленных спасённых Господом.\nи сердце Господу, Богу единому,\nХристу Спасителю славу поёт, славу поёт.',
    'здесь, на земле людей, Церковь томится,\nк Небу стремится, дух к Жениху влечёт.\nо, гряди, Господи, видишь, невеста ждёт\nТебе единому славу поёт, славу поёт.',
    'чудный прославленный, царственный Божий Сын,\nдивный Христос Господь в Небе нас ждёт.\nи сердце Господу, Богу единому,\nХристу Спасителю славу поёт, славу поёт.',
  ],
  c: ['Em H7\nAm H7 Em E7\nAm D G C\nAm H7 Em E', 'Am D G C\nAm H7 Em E', 'E'],
  o: [
    { c: 0, k: 15, w: 8 },
    {
      c: 0,
      k: 39,
      p: [
        [5, 12],
        [4, 6, 12, 18],
        [4, 5, 11, 12],
        [4, 5, 11, 17],
      ],
      t: 0,
      w: 0,
    },
    {
      c: 1,
      k: 94,
      p: [
        [4, 5, 11, 12],
        [4, 5, 11],
      ],
      t: 1,
      w: 9,
    },
    {
      c: 0,
      k: -39,
      p: [
        [5, 13],
        [5, 7, 13, 15],
        [5, 7, 13, 15],
        [4, 6, 12, 18],
      ],
      t: 3,
      w: 2,
    },
    {
      c: 1,
      k: 94,
      p: [
        [4, 5, 11, 12],
        [4, 5, 11, 17],
      ],
      r: { 'b0:0': 2 },
      t: 1,
      w: 1,
    },
    { c: 2, k: 58, p: [[4]], r: { '0:1b': 2, '~0:0': 1 }, t: 2, w: 10 },
    {
      c: 0,
      k: 39,
      p: [
        [4, 14],
        [5, 6, 13, 16],
        [6, 7, 13, 16],
        [4, 6, 12, 18],
      ],
      t: 4,
      w: 4,
    },
    { a: 1, r: { 'a0:0': 2 }, w: 11, _r: [{ '0:1a': 2, '~0:0': 1 }] },
    {
      c: 0,
      k: -39,
      p: [
        [4, 12],
        [-2, 4, 7, 15],
        [5, 7, 13, 15],
        [4, 6, 12, 18],
      ],
      t: 5,
      w: 6,
    },
    { a: 1, r: { '~0:0': 2 }, w: 7, _r: [{ '0:1c': 2, '~0:0': 1 }] },
  ],
  am: {
    '24f': { '0': [8], '7.2': [0], '20.9': [1], '34.4': [9], '48.2': [2], '75.1': [1], '88.7': [6], '115.9': [9] },
  },
};

const localeStub = { [DynLocaleKey.CmComKind]: {} } as unknown as LocaleDynamic<Langi>;
CmComOrders.getLangLocales = () => localeStub;

const comRow = { ...realComJson, m: CmComMod.def, l: Langi.Ru } as unknown as IExportableCom;
const am = takeFlatCmComAudioMarkPack(comRow.am);
const com = new CmCom(comRow, null, null, Bool.False);

const slides = com.makeExpandSlides(
  [0],
  true,
  TextCase.AsIs,
  com.makeExpandLines(TextCase.AsIs, {
    scope: CmComTextReplacementScope.TrackSlides,
    tail: comRow.al?.[0] ?? null,
  }),
  com.makeExpandLines(TextCase.AsIs),
);

const strId = (ordw: number, linei: number, repeati = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    0 as CmComNewlinerSamei,
  );

describe('takeCmEditorTabComAudioMarksMissingSlideIds on a real com', () => {
  it('flags exactly the unmarked occurrences of the real com', () => {
    const { countByStrId, isActive } = takeCmEditorTabComAudioMarksMarkedCounts(am, null);
    const trackMarks = am && Object.values(am)[0];

    expect(Object.hasOwn(trackMarks ?? {}, '0')).toBe(true);
    expect(Object.hasOwn(trackMarks ?? {}, '7.2')).toBe(true);
    expect(isActive).toBe(true);
    expect(countByStrId).toEqual({ w8l0: 1, w0l0: 1, w1l0: 2, w9l0: 2, w2l0: 1, w6l0: 1 });

    const { missingSlideIds, completeSlideIds } = takeCmEditorTabComAudioMarksMissingSlideIds(am, null, slides);

    expect(missingSlideIds).toEqual(new Set<CmBroadcastMonolineSlideOrdStrId>([strId(0, 2), strId(2, 2), strId(6, 2)]));
    expect(completeSlideIds).toEqual(
      new Set<CmBroadcastMonolineSlideOrdStrId>([strId(0, 0), strId(2, 0), strId(6, 0)]),
    );
  });
});
