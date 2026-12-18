import { describe, expect, it } from 'vitest';
import { CmAudioTail, CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { TextCase } from 'shared/model/common';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { takeCmComNamespaceSlides } from './takeCmComNamespaceSlides.utils';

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

const makeCom = (nl?: Record<number, string>[]) =>
  new CmCom(
    {
      w: comwi++,
      m: 1,
      n: 'Тест',
      l: Langi.Ru,
      t: ['общая строка текст', 'другая строка текст'],
      c: [],
      o: [
        { w: 1, k: CmComBlockKindKey.One, t: 0 },
        { w: 2, k: CmComBlockKindKey.One, t: 1 },
      ],
      nl,
      rp: [['/строка/', 'слово', 'o=1&t=12d']],
    } as never,
    null,
    null,
    Bool.False,
  );

const canonicalSlides = (com: CmCom, nameSpacei: number, tail: CmAudioTail | nil) =>
  com.makeExpandSlides(
    [nameSpacei, 0],
    true,
    TextCase.AsIs,
    com.makeExpandLines(TextCase.AsIs, { scope: CmComTextReplacementScope.TrackSlides, tail }),
    com.makeExpandLines(TextCase.AsIs),
  );

describe('takeCmComNamespaceSlides', () => {
  it('gives deep-equal slides for tr-style and points-style calls with the same com, namespace and tail', () => {
    const com = makeCom([{ 1: '2' }]);
    const trSlides = takeCmComNamespaceSlides(com, 1, tail12d);
    const pointsSlides = takeCmComNamespaceSlides(com, 1, tail12d);

    expect(trSlides).toEqual(pointsSlides);
    expect(trSlides).toEqual(canonicalSlides(com, 1, tail12d));
  });

  it('falls back to nl[0] for [nameSpacei, 0] when nl[1] is absent', () => {
    const com = makeCom([{ 1: '2' }]);

    expect(takeCmComNamespaceSlides(com, 1, tail12d).map(slide => slide.lines)).toEqual(
      takeCmComNamespaceSlides(com, 0, tail12d).map(slide => slide.lines),
    );
  });

  it('is consistent for the zero namespace and nil tail', () => {
    const com = makeCom([{ 1: '2' }]);

    expect(takeCmComNamespaceSlides(com, 0, null)).toEqual(canonicalSlides(com, 0, null));
  });
});
