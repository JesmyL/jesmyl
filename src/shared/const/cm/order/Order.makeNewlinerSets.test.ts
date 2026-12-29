import { describe, expect, it } from 'vitest';
import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { takeCmComNewlinerLineSets } from 'shared/utils/cm/com/takeCmComNewlinerLineSets.utils';
import { takeCmComNamespaceSlides } from 'shared/utils/cm/com/takeCmComNamespaceSlides.utils';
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

  it('carries the configured original-text split to rp-replaced lines under both clean keys', () => {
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

  it('pins the original clean key with the empty split of a replaced line without own config', () => {
    const com = makeCom(
      ['общая строка текст', 'общая строка текст', 'общая строка текст'],
      [['/общая/', 'другая', 'o=1&t=12d']],
      [{ 2: '2' }],
    );

    const slides = makeSlides(com, CmComTextReplacementScope.TrackSlides, tail12d);

    expect(slidesOf(slides, 1)[0].lines).toEqual(['Другая строка текст']);
    expect(slidesOf(slides, 2)[0].lines).toEqual(['Общая', 'строка текст']);
    expect(slidesOf(slides, 2)).toHaveLength(1);
    expect(slidesOf(slides, 3)[0].lines).toEqual(['Общая строка текст']);
  });

  it('keeps sharing identical lines without rp', () => {
    const com = makeCom(['общая строка текст', 'общая строка текст'], undefined, [{ 1: '2' }]);

    const slides = com.makeExpandSlides([0], true, undefined);

    expect(slidesOf(slides, 1)[0].lines).toEqual(['Общая', 'строка текст']);
    expect(slidesOf(slides, 2)[0].lines).toEqual(['Общая', 'строка текст']);
  });

  it('keeps an unsplit first occurrence authoritative for later lines with the same clean key', () => {
    const com = makeCom(['общая строка текст', 'общая строка текст', 'общая строка текст'], undefined, [{ 2: '-2' }]);

    const slides = com.makeExpandSlides([0], true, undefined);

    expect(slidesOf(slides, 1)).toHaveLength(1);
    expect(slidesOf(slides, 1)[0].lines).toEqual(['Общая строка текст']);
    expect(slidesOf(slides, 2).map(slide => slide.lines)).toEqual([['Общая'], ['строка текст']]);
    expect(slidesOf(slides, 3)).toHaveLength(1);
    expect(slidesOf(slides, 3)[0].lines).toEqual(['Общая строка текст']);
  });

  it('carries the original split to an rp-replaced line even when its word count changes', () => {
    const com = makeCom(
      ['общая строка текст', 'общая строка текст'],
      [['/строка/', 'строка новая', 'o=2&t=12d']],
      [{ 1: '2' }],
    );

    const slides = makeSlides(com, CmComTextReplacementScope.TrackSlides, tail12d);
    const blockA = slidesOf(slides, 1);
    const blockB = slidesOf(slides, 2);

    expect(blockA).toHaveLength(1);
    expect(blockA[0].lines).toEqual(['Общая', 'строка текст']);
    expect(blockB).toHaveLength(1);
    expect(blockB[0].lines).toEqual(['Общая', 'строка новая текст']);
  });

  it('matches the original line by totalLinei when the coordinate lookup misses', () => {
    const com = makeCom(
      ['общая строка текст', 'общая строка текст'],
      [['/строка/', 'фраза', 'o=2&t=12d']],
      [{ 1: '2' }],
    );
    const lines = com.makeExpandLines(TextCase.AsIs, { scope: CmComTextReplacementScope.TrackSlides, tail: tail12d });
    const originalLines = com
      .makeExpandLines(TextCase.AsIs)
      .map(originalLine =>
        (originalLine.ord.wid as number) === 2 ? { ...originalLine, ord: lines[0].ord } : originalLine,
      );
    const lineSets = takeCmComNewlinerLineSets(com, [0], lines, originalLines);

    const setsOf = (ordw: number) => {
      const line = lines.find(line => (line.ord.wid as number) === ordw);
      if (!line) throw 'line not found';
      return lineSets.get(line)?.currentSet;
    };

    expect(setsOf(2)?.size).toBeGreaterThan(0);
    expect(setsOf(2)).toEqual(setsOf(1));
  });
});

describe('CmComOrder.makeNewlinerSets repeated rewritten lines', () => {
  it('shares the rewritten repeat occurrence split with another block instead of the first occurrence split', () => {
    const text =
      'один два три четыре пять шесть,\nчетыре пять шесть семь восемь девять,\nсемь восемь девять десять одиннадцать двенадцать,\nдесять одиннадцать двенадцать тринадцать четырнадцать пятнадцать.';
    const repeat = { '0:1-3': 2 };
    const com = new CmCom(
      {
        w: comwi++,
        m: 1,
        n: 'Тест',
        l: Langi.Ru,
        t: [text],
        c: [],
        o: [
          { w: 1, k: CmComBlockKindKey.One, t: 0, r: repeat },
          { w: 3, k: CmComBlockKindKey.One, t: 0, r: repeat },
        ],
        nl: [{ 1: '2/4 2 2 2' }],
      } as never,
      null,
      null,
      Bool.False,
    );

    const slides = com.makeExpandSlides([0], true, undefined);
    const linesOf = (ordw: number, repeati: number) =>
      slides
        .filter(slide => (slide.ord.wid as number) === ordw && slide.linei === 0 && slide.repeati === repeati)
        .map(slide => slide.lines);

    expect(linesOf(1, 0)[0].slice(0, 2)).toEqual(['Один', 'два три четыре пять шесть,']);
    expect(linesOf(1, 1)[0].slice(0, 2)).toEqual(['два три четыре', 'пять шесть,']);
    expect(linesOf(3, 1)).toEqual(linesOf(1, 1));
    expect(linesOf(3, 0)).toEqual(linesOf(1, 0));
    expect(linesOf(3, 1)[0].slice(0, 2)).not.toEqual(linesOf(1, 0)[0].slice(0, 2));
  });
});

describe('CmComOrder.makeNewlinerSets clear-line alignment', () => {
  it('shares a split between lines whose clear-line differs only in punctuation, spaces and dashes', () => {
    const com = makeCom(['общая строка текст', 'общая, строка-текст!'], undefined, [{ 1: '2' }]);

    const slides = com.makeExpandSlides([0], true, undefined);

    expect(slidesOf(slides, 1)[0].lines).toEqual(['Общая', 'строка текст']);
    expect(slidesOf(slides, 2)[0].lines).toEqual(['Общая,', 'строка-текст!']);
  });

  it('pins an unconfigured first occurrence as empty even when original lines are provided', () => {
    const lineText = 'шало-о-о-о-ом';
    const com = makeCom([lineText, lineText, lineText], undefined, [{}, { 2: '-1' }]);
    const lines = com.makeExpandLines(TextCase.AsIs, { scope: CmComTextReplacementScope.TrackSlides, tail: null });
    const originalLines = com.makeExpandLines(TextCase.AsIs);
    const lineSets = takeCmComNewlinerLineSets(com, [1, 0], lines, originalLines);

    const setsOf = (ordw: number) => {
      const line = lines.find(line => (line.ord.wid as number) === ordw);
      if (!line) throw 'line not found';
      return lineSets.get(line)?.currentSet;
    };

    expect(setsOf(1)?.size).toBe(0);
    expect([...(setsOf(2) ?? [])]).toEqual([-1]);
    expect(setsOf(3)).toEqual(setsOf(1));
  });
});

describe('CmComOrder.makeNewlinerSets namespace variants', () => {
  const makeVariantSlides = (com: CmCom, nameSpaceiVariants: number[]) =>
    com.makeExpandSlides(nameSpaceiVariants, true, undefined);

  it('falls back to nl[0] for a block configured only there when [1, 0] is used', () => {
    const com = makeCom(['одна две три', 'четыре пять шесть'], undefined, [{ 1: '2' }]);

    const slides = makeVariantSlides(com, [1, 0]);

    expect(slidesOf(slides, 1)[0].lines).toEqual(['Одна', 'две три']);
    expect(slidesOf(slides, 2)[0].lines).toEqual(['Четыре пять шесть']);
  });

  it('renders the same shapes as nl[0] for [1, 0] when nl[1] is absent', () => {
    const com = makeCom(['одна две три'], undefined, [{ 1: '2' }]);

    expect(makeVariantSlides(com, [1, 0]).map(slide => slide.text)).toEqual(
      makeVariantSlides(com, [0]).map(slide => slide.text),
    );
  });

  it('shows blocks as-is when nl is absent', () => {
    const com = makeCom(['одна две три'], undefined, undefined);

    expect(slidesOf(makeVariantSlides(com, [1, 0]), 1)[0].lines).toEqual(['Одна две три']);
  });

  it('does not fall back to nl[0] for a single [1] variant when nl[1] is absent', () => {
    const com = makeCom(['одна две три'], undefined, [{ 1: '2' }]);

    expect(slidesOf(makeVariantSlides(com, [1]), 1)[0].lines).toEqual(['Одна две три']);
  });
});

describe('CmComNewlinerLineSets shared resolver', () => {
  it('shares the first block split with later same-text occurrences in the resolver and slides', () => {
    const lineText = 'будем петь с тобой.';
    const com = makeCom([lineText, lineText, lineText], undefined, [{}, { 1: '-13' }]);
    const lines = com.makeExpandLines(TextCase.AsIs, { scope: CmComTextReplacementScope.TrackSlides, tail: null });
    const originalLines = com.makeExpandLines(TextCase.AsIs);
    const lineSets = takeCmComNewlinerLineSets(com, [1, 0], lines, originalLines);

    const setsOf = (ordw: number) => {
      const line = lines.find(line => (line.ord.wid as number) === ordw);
      if (!line) throw 'line not found';
      return lineSets.get(line)?.currentSet;
    };

    expect(setsOf(1)?.size).toBeGreaterThan(0);
    expect(setsOf(2)).toEqual(setsOf(1));
    expect(setsOf(3)).toEqual(setsOf(1));

    const slides = takeCmComNamespaceSlides(com, 1, null);
    const linesOf = (ordw: number) => slidesOf(slides, ordw).map(slide => slide.lines);

    expect(linesOf(1)[0].length).toBeGreaterThan(1);
    expect(linesOf(2)).toEqual(linesOf(1));
    expect(linesOf(3)).toEqual(linesOf(1));
  });
});
