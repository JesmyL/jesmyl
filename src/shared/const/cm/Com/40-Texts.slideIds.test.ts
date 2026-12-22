import { describe, expect, it } from 'vitest';
import { CmComTextReplacementScope, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.One]: 'Куплет',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

let comwi = 1700000000901;

const makeSlides = (text: string, lineConfig: string) => {
  const com = new CmCom(
    {
      w: comwi++,
      m: 1,
      n: 'Тест',
      l: Langi.Ru,
      t: [text],
      c: [],
      o: [{ w: 1, k: CmComBlockKindKey.One, t: 0 }],
      nl: [{ 1: lineConfig }],
    } as never,
    null,
    null,
    Bool.False,
  );

  return com.makeExpandSlides([0], true, undefined).filter(slide => slide.ord.wid === 1);
};

describe('_expandSlides olrw slide ids', () => {
  it('gives the wrap-word digit to the segment before the break and 0 to the final segment', () => {
    const slides = makeSlides('Первое второе третье четвертое', '3');

    expect(slides).toHaveLength(1);
    expect(slides[0].id).toBe('o1');
    expect(slides[0]._id).toBe('o1');
    expect(slides[0].wordi).toBe(0);
    expect([...slides[0].ids].sort()).toEqual(['o1', 'o1w3']);
  });

  it('uses the negative break word index as the next slide id and omits it in a string', () => {
    const slides = makeSlides('Первое второе третье четвертое', '-3');

    expect(slides.map(slide => slide.id)).toEqual(['o1', 'o1w3']);
    expect(slides.map(slide => slide.wordi)).toEqual([0, 3]);
    expect(slides.map(slide => slide.lines)).toEqual([['Первое второе'], ['третье четвертое']]);
    expect(slides.map(slide => slide._id)).toEqual(['o1', 'o1']);
    expect([...slides[0].ids].sort()).toEqual(['o1', 'o1w3']);
    expect([...slides[1].ids].sort()).toEqual(['o1', 'o1w3']);
  });

  it('maps the end-of-line sentinel to 0 and never emits ids for ±1 markers', () => {
    const negativeLineMarker = makeSlides('Первое второе третье', '-13');
    const positiveLineMarker = makeSlides('Первое второе третье', '13');

    [negativeLineMarker, positiveLineMarker].forEach(slides => {
      expect(slides).toHaveLength(1);
      expect(slides[0].id).toBe('o1');
      expect([...slides[0].ids].sort()).toEqual(['o1', 'o1w3']);
      expect([...slides[0].ids].some(id => id.endsWith('w1'))).toBe(false);
    });
  });

  it('uses abs word index for negative breaks and keeps break segments in ids', () => {
    const slides = makeSlides('Первое второе третье четвертое', '-34');

    expect(slides.map(slide => slide.id)).toEqual(['o1', 'o1w3']);
    expect(slides[1].lines).toEqual(['третье', 'четвертое']);
    expect(slides[1].ids.has('o1w4' as never)).toBe(true);
    expect(slides[1].ids.has('o1w3' as never)).toBe(true);
  });

  it('produces identical slides across text replacement scopes', () => {
    const com = new CmCom(
      {
        w: comwi++,
        m: 1,
        n: 'Тест',
        l: Langi.Ru,
        t: ['Первое второе третье четвертое'],
        c: [],
        o: [{ w: 1, k: CmComBlockKindKey.One, t: 0 }],
        nl: [{ 1: '-3' }],
      } as never,
      null,
      null,
      Bool.False,
    );
    const trackLines = com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.TrackSlides, tail: null });
    const simpleLines = com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.SimpleText, tail: null });
    const originalLines = com.makeExpandLines(undefined);

    const shapeOf = (slides: ReturnType<typeof makeSlides>) =>
      slides
        .filter(slide => slide.ord.wid === 1)
        .map(slide => ({ id: slide.id, wordi: slide.wordi, lines: slide.lines, ids: [...slide.ids].sort() }));

    expect(shapeOf(com.makeExpandSlides([0], true, undefined, trackLines, originalLines))).toEqual(
      shapeOf(com.makeExpandSlides([0], true, undefined, simpleLines, originalLines)),
    );
  });

  it('never produces a negative wordi digit in any slide or segment id', () => {
    const slides = makeSlides('Первое второе третье четвертое пятое', '-3-5 2');

    slides.forEach(slide => {
      [slide.id, slide._id, ...slide.ids].forEach(id => {
        expect(id).not.toMatch(/w-/);
        expect(slide.wordi).toBeGreaterThanOrEqual(0);
      });
    });
  });
});
