import { describe, expect, it } from 'vitest';
import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.Enter]: 'Вступление',
    [CmComBlockKindKey.One]: 'Куплет',
    [CmComBlockKindKey.Final]: 'Финал',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const tail12d = '12d' as CmAudioTail;

let comwi = 1700000000001;

const makeCom = (texts: string[], rp?: CmComTextReplacementRule[], nl?: Record<number, string>[]) =>
  new CmCom(
    {
      w: comwi++,
      m: 1,
      n: 'Тест',
      l: Langi.Ru,
      t: texts,
      c: [],
      o: texts.map((_, texti) => ({ w: texti + 1, k: CmComBlockKindKey.One, t: texti })),
      nl,
      rp,
    } as never,
    null,
    null,
    Bool.False,
  );

const makeSlides = (com: CmCom, scope: CmComTextReplacementScope, tail: CmAudioTail | nil) => {
  const replacedLines = com.makeExpandLines(undefined, { scope, tail });
  const originalLines = com.makeExpandLines(undefined);

  return com.makeExpandSlides([0], true, undefined, replacedLines, originalLines);
};

const slidesOf = (slides: CmBroadcastMonolineSlide[], ordw: number) =>
  slides.filter(slide => (slide.ord.wid as number) === ordw);

describe('CmComOrder.makeNewlinerSets with rp', () => {
  it('splits an identical line in another block via the original clean key', () => {
    const com = makeCom(
      ['общая строка текст', 'общая строка текст'],
      [['/общая/', 'другая', 'o=1&t=12d']],
      [{ 1: '2' }],
    );

    const blockB = slidesOf(makeSlides(com, CmComTextReplacementScope.TrackSlides, tail12d), 2);

    expect(blockB).toHaveLength(1);
    expect(blockB[0].lines).toEqual(['Общая', 'строка текст']);
  });

  it('does not poison the replaced clean key with an empty set', () => {
    const com = makeCom(
      ['общая строка текст', 'общая строка текст', 'общая строка текст'],
      [['/строка/', 'фраза', 'o=2;3&t=12d']],
      [{ 1: '2' }],
    );

    const slides = makeSlides(com, CmComTextReplacementScope.TrackSlides, tail12d);
    const blockB = slidesOf(slides, 2);
    const blockC = slidesOf(slides, 3);

    expect(blockB).toHaveLength(1);
    expect(blockB[0].lines).toEqual(['Общая', 'фраза текст']);
    expect(blockC).toHaveLength(1);
    expect(blockC[0].lines).toEqual(['Общая', 'фраза текст']);
  });

  it('keeps sharing identical lines without rp', () => {
    const com = makeCom(['общая строка текст', 'общая строка текст'], undefined, [{ 1: '2' }]);

    const slides = com.makeExpandSlides([0], true, undefined);

    expect(slidesOf(slides, 1)[0].lines).toEqual(['Общая', 'строка текст']);
    expect(slidesOf(slides, 2)[0].lines).toEqual(['Общая', 'строка текст']);
  });

  it('shares the split as-is when rp changes the word count', () => {
    const com = makeCom(
      ['общая строка текст', 'общая строка текст'],
      [['/строка/', 'строка новая', 'o=2&t=12d']],
      [{ 1: '2' }],
    );

    const blockB = slidesOf(makeSlides(com, CmComTextReplacementScope.TrackSlides, tail12d), 2);

    expect(blockB).toHaveLength(1);
    expect(blockB[0].lines).toEqual(['Общая', 'строка новая текст']);
  });
});
