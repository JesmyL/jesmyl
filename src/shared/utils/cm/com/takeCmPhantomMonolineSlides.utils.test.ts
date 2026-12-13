import { describe, expect, it } from 'vitest';
import {
  CmComLinei,
  CmComLineiZero,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerSamei,
  CmComOrderWid,
  CmComWidZero,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';
import {
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { mergeCmPhantomMonolineSlides } from './mergeCmPhantomMonolineSlides.utils';
import { takeCmPhantomBaseSlide } from './takeCmPhantomBaseSlide.utils';
import { takeCmPhantomMonolineSlides } from './takeCmPhantomMonolineSlides.utils';

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] },
  null,
  null,
  Bool.False,
);

const makeOrd = (wid: number) => new CmComOrder({ top: { w: wid as CmComOrderWid }, header: () => '' }, stubCom);

const sel = (ordw: number, linei: number, repeati: number, samei = 0) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    samei as CmComNewlinerSamei,
  );

const strId = (ordw: number, linei: number, repeati = 0, samei = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    samei as CmComNewlinerSamei,
  );

const makeSlide = (
  ordw: number,
  linei: number,
  repeati = 0,
  extraIds: CmBroadcastMonolineSlideOrdStrId[] = [],
  text = `line ${linei}`,
  samei = 0,
): CmBroadcastMonolineSlide => {
  const ord = makeOrd(ordw);
  const id = strId(ordw, linei, repeati, samei);

  return {
    _id: strId(ordw, linei, repeati),
    id,
    ids: new Set([id, ...extraIds]),
    ord,
    lines: [text],
    text,
    linei: linei as CmComLinei,
    repeati: repeati as CmComNewlinerRepeati,
    samei: samei as CmComNewlinerSamei,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
    minText: makeSymbolFreeUpperCaseSlavicText(text),
  };
};

const family = (ordw: number, lineCount = 3) => Array.from({ length: lineCount }, (_, linei) => makeSlide(ordw, linei));

describe('takeCmPhantomMonolineSlides', () => {
  it('creates family phantoms for a marked repeat that has no real slide but has a target', () => {
    const slides = family(22);
    const { phantomSlides, phantomIds } = takeCmPhantomMonolineSlides(slides, [sel(22, 1, 2)]);

    expect([...phantomIds]).toEqual([strId(22, 0, 2), strId(22, 1, 2), strId(22, 2, 2)]);
    expect(phantomSlides.map(slide => slide.id)).toEqual([strId(22, 0, 2), strId(22, 1, 2), strId(22, 2, 2)]);
    expect(phantomSlides.at(1)?.repeati).toBe(2);
    expect(phantomSlides.at(1)?.text).toBe('line 1');
  });

  it('keeps a mark bound through an ids member out of phantoms', () => {
    const slides = [makeSlide(22, 1, 0, [strId(22, 1, 2)]), makeSlide(22, 2)];

    expect(takeCmPhantomMonolineSlides(slides, [sel(22, 1, 2)]).phantomSlides).toEqual([]);
  });

  it('keeps a mark bound to a real repeat slide out of phantoms', () => {
    const slides = [makeSlide(22, 1), makeSlide(22, 1, 2)];

    expect(takeCmPhantomMonolineSlides(slides, [sel(22, 1, 2)]).phantomSlides).toEqual([]);
  });

  it('expands the whole target family and places it after the family', () => {
    const slides = [...family(22), makeSlide(30, CmComLineiZero)];
    const { phantomSlides } = takeCmPhantomMonolineSlides(slides, [sel(22, 0, 1)]);
    const merged = mergeCmPhantomMonolineSlides(slides, phantomSlides);

    expect(phantomSlides.map(slide => slide.id)).toEqual([strId(22, 0, 1), strId(22, 1, 1), strId(22, 2, 1)]);
    expect(merged.map(slide => slide.id)).toEqual([
      strId(22, 0),
      strId(22, 1),
      strId(22, 2),
      strId(22, 0, 1),
      strId(22, 1, 1),
      strId(22, 2, 1),
      strId(30, 0),
    ]);
  });

  it('builds ascending repeat blocks when several levels initiate one family', () => {
    const { phantomSlides } = takeCmPhantomMonolineSlides(family(22), [sel(22, 0, 2), sel(22, 1, 1)]);

    expect(phantomSlides.map(slide => slide.id)).toEqual([
      strId(22, 0, 1),
      strId(22, 1, 1),
      strId(22, 2, 1),
      strId(22, 0, 2),
      strId(22, 1, 2),
      strId(22, 2, 2),
    ]);
  });

  it('keeps a repeat whose exact slide is bound in another split out of phantoms', () => {
    expect(takeCmPhantomMonolineSlides(family(22), [sel(22, 1, 2)], new Set([strId(22, 1, 2)])).phantomSlides).toEqual(
      [],
    );
  });

  it('skips a broken selector without a target slide', () => {
    expect(takeCmPhantomMonolineSlides(family(22), [sel(99, 1, 2)]).phantomSlides).toEqual([]);
  });

  it('detects a nonzero-samei repeat mark and keeps the samei in its phantom', () => {
    const slides = [makeSlide(22, 1, 0, [], 'line one same', 1)];
    const { phantomSlides } = takeCmPhantomMonolineSlides(slides, [sel(22, 1, 2, 1)]);

    expect(phantomSlides.map(slide => slide.id)).toEqual([strId(22, 1, 2, 1)]);
    expect(phantomSlides[0].samei).toBe(1);
    expect(phantomSlides[0].repeati).toBe(2);
  });

  it('dedupes nonzero-samei family lines into a single phantom', () => {
    const slides = [makeSlide(22, 1, 0, [], 'base samei', 1), makeSlide(22, 1, 1, [], 'repeat samei', 1)];
    const { phantomSlides } = takeCmPhantomMonolineSlides(slides, [sel(22, 1, 2, 1)]);

    expect(phantomSlides.map(slide => slide.id)).toEqual([strId(22, 1, 2, 1)]);
    expect(phantomSlides[0].text).toBe('base samei');
  });

  it('resolves a nonzero-samei base slide and refuses a zero-repeat selector', () => {
    const slides = [makeSlide(22, 1, 0, [], 'base', 1), makeSlide(22, 1, 2, [], 'repeat', 1)];

    expect(takeCmPhantomBaseSlide(slides, sel(22, 1, 2, 1))?.id).toBe(strId(22, 1, 0, 1));
    expect(takeCmPhantomBaseSlide(slides, sel(22, 1, 0, 1))).toBeNull();
  });
});
