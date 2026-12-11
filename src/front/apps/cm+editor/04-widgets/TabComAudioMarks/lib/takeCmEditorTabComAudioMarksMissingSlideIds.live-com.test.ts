import { AtomaricLocalStorage, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';
import { describe, expect, it } from 'vitest';
import { CmComAudioMarkPack, CmComMod, CmComOrderWidNever, IExportableCom, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { parseCmComAudioMarkPack } from 'shared/utils/cm/com/parseCmComAudioMarkPack.utils';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

const liveComJson = {
  w: 1610443752890,
  n: 'Ангелы в небе Господа славят',
  d: 4,
  nl: [
    { '0': '4 35 -13 35', '2': '4 4 -14 3', '4': '5 4 -14 3', '6': '3 4', '9': '3 3' },
    { '0': '4 -13 -13 -13-5', '2': '4 -14 -14 -13', '4': '5 -14 -14 -13', '6': '3 -14', '9': '3 -13', '10': '-1' },
  ],
  al: ['24f'],
  t: [
    'ангелы в Небе Господа славят,\nславу, достойную Богу поют, Богу поют:\nвечная слава, вечная слава,\nвечная слава, слава Христу! слава Христу!',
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
  rp: [
    ['/Господом/', 'быть', 'o=2&t=24f'],
    ['/славу поёт/g', 'всё подарить', 'o=2&t=24f'],
  ],
  am: {
    '24f': {
      '0': [8],
      '7.2': [0],
      '20.9': [0, 2],
      '34.4': [9],
      '48.2': [2],
      '75.1': [1, 0, 1],
      '88.7': [6],
      '115.9': [7, 0, 1],
      '14.52': [0, 1],
      '27.94': [0, 3],
      '33.04': [0, 3, 0, 1],
      '41.44': [9, 1],
      '55.06': [2, 1],
      '61.95': [2, 2],
      '68.58': [2, 3],
      '82.09': [1, 1, 1],
      '95.87': [6, 1],
      '102.71': [6, 2],
      '109.35': [6, 3],
      '123.04': [7, 1, 1],
      '127.98': '',
    },
  },
};

const localeStub = { [DynLocaleKey.CmComKind]: {} } as unknown as LocaleDynamic<Langi>;
CmComOrders.getLangLocales = () => localeStub;

const makeCom = () =>
  new CmCom(
    { ...structuredClone(liveComJson), m: CmComMod.def, l: Langi.Ru } as unknown as IExportableCom,
    null,
    null,
    Bool.False,
  );

const countByStrId = takeSlideMarkCountByStrId(parseCmComAudioMarkPack(liveComJson.am) as CmComAudioMarkPack);

const rendered = (slides: CmBroadcastMonolineSlide[]) => slides.filter(slide => slide.ord.wid !== CmComOrderWidNever);

const setsOf = (slides: CmBroadcastMonolineSlide[]) => takeTimemarkGroupMarkStateSets(slides, countByStrId);

describe('takeCmEditorTabComAudioMarksMissingSlideIds on the live com', () => {
  it('keeps the back slides1 expansion pollution-free across namespace runs', () => {
    const freshCom = makeCom();
    const freshSlides1 = freshCom.makeExpandSlides(1, true, undefined, freshCom.makeExpandLines(null));
    const freshSets = setsOf(freshSlides1);

    const pollutedCom = makeCom();
    pollutedCom.makeExpandSlides(0, true, undefined, pollutedCom.makeExpandLines(null));
    const pollutedSlides1 = pollutedCom.makeExpandSlides(1, true, undefined, pollutedCom.makeExpandLines(null));
    const pollutedSets = setsOf(pollutedSlides1);

    expect(freshSlides1.length).toBe(36);
    expect(rendered(freshSlides1).length).toBe(35);
    expect(freshSets).toEqual({ deficientIds: new Set(), completeIds: new Set() });

    expect(pollutedSlides1.length).toBe(freshSlides1.length);
    expect(rendered(pollutedSlides1).length).toBe(rendered(freshSlides1).length);
    expect(pollutedSets).toEqual(freshSets);
  });

  it('stays pure on the second-namespace expansion', () => {
    const com = makeCom();
    const slides1 = com.makeExpandSlides(1, true, undefined, com.makeExpandLines(null));
    const { deficientIds, completeIds } = setsOf(slides1);

    expect(rendered(slides1).length).toBe(35);
    expect(deficientIds).toEqual(new Set());
    expect(completeIds).toEqual(new Set());
  });
});
