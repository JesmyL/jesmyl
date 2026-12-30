import { StrRegExp } from 'regexpert';
import { describe, expect, it } from 'vitest';
import { CmComTextReplacementRule, IExportableCom, Langi } from 'shared/api';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { takeComSlidesForNameSpace } from './comSlideChangesSlides.utils';
import { takeComSlideChangesUpdate } from './takeComSlideChangesUpdate.utils';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.One]: 'Куплет',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const editor1 = 101 as never;
const editor2 = 202 as never;
const editor3 = 303 as never;

let comwi = 1700000000101;

const rule = (regExp: string, replaceTo: string, options: string): CmComTextReplacementRule => [
  regExp as StrRegExp,
  replaceTo,
  options,
];

const makeTop = (
  texts: string[],
  nl?: { [ordw: number]: string }[],
  options?: { rp?: CmComTextReplacementRule[]; r?: number },
): IExportableCom => ({
  w: comwi++ as never,
  m: 1 as never,
  n: 'Тест',
  l: Langi.Ru,
  t: texts,
  c: [],
  o: texts.map((_, texti) => ({
    w: (texti + 1) as never,
    k: CmComBlockKindKey.One,
    t: texti,
    ...(options?.r ? { r: options.r } : {}),
  })),
  nl: nl as never,
  rp: options?.rp as never,
});

const withSc = (top: IExportableCom, sc: ReturnType<typeof takeComSlideChangesUpdate>): IExportableCom => ({
  ...top,
  sc,
});

const firstSlideOf = (top: IExportableCom, nameSpacei: number) => takeComSlidesForNameSpace(top, nameSpacei)[0];

const markOf = (sc: ReturnType<typeof takeComSlideChangesUpdate>, nameSpacei = 0) => sc?.[nameSpacei];

describe('takeComSlideChangesUpdate', () => {
  it('creates a mark with the undecorated fragment text and editor id on a text change', () => {
    const oldTop = makeTop(['первый слайд']);
    const newTop = makeTop(['второй слайд']);
    const oldSlide = firstSlideOf(oldTop, 0);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(sc?.dl).toBe(1000);
    expect(sc?.sh).toBe(Bool.False);
    expect(markOf(sc)).toEqual({
      [oldSlide.id]: { t: 'Первый слайд', au: 101 },
    });
  });

  it('keeps the initial undecorated fragment text and overwrites the author on repeated edits', () => {
    const initialTop = makeTop(['начальный слайд']);
    const changedTop = makeTop(['изменённый слайд']);
    const changedAgainTop = makeTop(['ещё раз изменённый слайд']);
    const oldSlide = firstSlideOf(initialTop, 0);

    const firstSc = takeComSlideChangesUpdate(initialTop, changedTop, editor1, 1000);
    const secondSc = takeComSlideChangesUpdate(withSc(changedTop, firstSc), changedAgainTop, editor2, 2000);

    expect(markOf(firstSc)?.[oldSlide.id]).toEqual({ t: 'Начальный слайд', au: 101 });
    expect(markOf(secondSc)?.[oldSlide.id]).toEqual({ t: 'Начальный слайд', au: 202 });
    expect(secondSc?.dl).toBe(2000);
    expect(secondSc?.sh).toBe(Bool.False);
  });

  it('keeps the author when the edit does not change the marked slide text', () => {
    const initialTop = makeTop(['начальный слайд', 'другой слайд']);
    const changedTop = makeTop(['изменённый слайд', 'другой слайд']);
    const changedOtherTop = makeTop(['изменённый слайд', 'изменённый другой слайд']);
    const oldSlide = firstSlideOf(initialTop, 0);

    const firstSc = takeComSlideChangesUpdate(initialTop, changedTop, editor1, 1000);
    const secondSc = takeComSlideChangesUpdate(withSc(changedTop, firstSc), changedOtherTop, editor2, 2000);

    expect(markOf(secondSc)?.[oldSlide.id]).toEqual({ t: 'Начальный слайд', au: 101 });
  });

  it('self-heals a mark stored in the current decorated fragment form when the slide text returns', () => {
    const initialTop = makeTop(['начальный слайд']);
    const changedTop = makeTop(['изменённый слайд']);
    const changedAgainTop = makeTop(['ещё раз изменённый слайд']);
    const oldSlide = firstSlideOf(initialTop, 0);

    const firstSc = takeComSlideChangesUpdate(initialTop, changedTop, editor1, 1000);
    expect(markOf(firstSc)?.[oldSlide.id]).toEqual({ t: 'Начальный слайд', au: 101 });

    const secondSc = takeComSlideChangesUpdate(withSc(changedTop, firstSc), changedAgainTop, editor2, 2000);
    expect(markOf(secondSc)).toBeTruthy();

    const backSc = takeComSlideChangesUpdate(withSc(changedAgainTop, secondSc), initialTop, editor3, 3000);
    expect(markOf(backSc)).toBeUndefined();
    expect(backSc?.dl).toBe(3000);
  });

  it('keeps stale marks for removed slides and creates a mark for a stale old slide', () => {
    const oldTop = makeTop(['удаляемый слайд', 'остающийся слайд']);
    const newTop: IExportableCom = {
      ...oldTop,
      t: ['остающийся слайд'],
      o: [{ w: 2 as never, k: CmComBlockKindKey.One, t: 0 }],
    };
    const removedSlide = takeComSlidesForNameSpace(oldTop, 0).find(slide => (slide.ord.wid as number) === 1);

    expect(removedSlide).toBeTruthy();

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);
    expect(markOf(sc)?.[removedSlide!.id]).toEqual({ t: 'Удаляемый слайд', au: 101 });

    const editedNewTop: IExportableCom = { ...newTop, t: ['изменённый остающийся слайд'] };
    const nextSc = takeComSlideChangesUpdate(withSc(newTop, sc), editedNewTop, editor2, 2000);
    expect(markOf(nextSc)?.[removedSlide!.id]).toEqual({ t: 'Удаляемый слайд', au: 101 });
  });

  it('leaves the author unchanged when the editor id is unresolved', () => {
    const initialTop = makeTop(['начальный слайд']);
    const changedTop = makeTop(['изменённый слайд']);
    const changedAgainTop = makeTop(['ещё раз изменённый слайд']);
    const oldSlide = firstSlideOf(initialTop, 0);

    const firstSc = takeComSlideChangesUpdate(initialTop, changedTop, editor1, 1000);
    const unresolvedSc = takeComSlideChangesUpdate(withSc(changedTop, firstSc), changedAgainTop, null, 2000);
    const newSc = takeComSlideChangesUpdate(initialTop, changedTop, null, 3000);

    expect(markOf(unresolvedSc)?.[oldSlide.id]).toEqual({ t: 'Начальный слайд', au: 101 });
    expect(markOf(newSc)).toBeUndefined();
  });

  it('does not create marks for marker-only text edits', () => {
    const oldTop = makeTop(['раз два']);
    const newTop = makeTop(['//_раз два_\\\\']);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)).toBeUndefined();
  });

  it('ignores text replacements when comparing slides', () => {
    const rp = [rule('/кот/g', 'зверь', 'o=1&s'), rule('/пёс/g', 'зверь', 'o=1&s')];
    const oldTop = makeTop(['кот'], undefined, { rp });
    const newTop = makeTop(['пёс'], undefined, { rp });
    const oldSlide = firstSlideOf(oldTop, 0);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)?.[oldSlide.id]).toEqual({ t: 'Кот', au: 101 });
  });

  it('creates marks for visible changes after applying simple text replacements', () => {
    const rp = [rule('/кот/g', 'пёс', 'o=1&s')];
    const oldTop = makeTop(['кот сидит'], undefined, { rp });
    const newTop = makeTop(['кот спит'], undefined, { rp });
    const oldSlide = firstSlideOf(oldTop, 0);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)?.[oldSlide.id]).toEqual({ t: 'Кот сидит', au: 101 });
  });

  it('ignores track-scope text replacements in the main text comparison', () => {
    const rp = [rule('/кот/g', 'пёс', 'o=1&t=12d')];
    const oldTop = makeTop(['кот'], undefined, { rp });
    const newTop = makeTop(['пёс'], undefined, { rp });
    const oldSlide = firstSlideOf(oldTop, 0);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)?.[oldSlide.id]).toEqual({ t: 'Кот', au: 101 });
  });

  it('does not create marks when only rp rules change', () => {
    const oldRp = [rule('/кот/g', 'зверь', 'o=1&s')];
    const newRp = [rule('/кот/g', 'пёс', 'o=1&s')];
    const oldTop = makeTop(['кот сидит', 'дом стоит'], undefined, { rp: oldRp });
    const newTop = makeTop(['кот сидит', 'дом стоит'], undefined, { rp: newRp });

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)).toBeUndefined();
  });

  it('removes a pre-existing false mark whose t equals the current undecorated text on an rp-rule recheck', () => {
    const oldRp = [rule('/кот/g', 'зверь', 'o=1&s')];
    const newRp = [rule('/кот/g', 'пёс', 'o=1&s')];
    const oldTop = makeTop(['кот сидит'], undefined, { rp: oldRp });
    const oldSlide = firstSlideOf(oldTop, 0);
    const oldTopWithMark: IExportableCom = {
      ...oldTop,
      sc: { 0: { [oldSlide.id]: { t: 'Кот сидит', au: editor1 } } },
    };
    const newTop = makeTop(['кот сидит'], undefined, { rp: newRp });

    const sc = takeComSlideChangesUpdate(oldTopWithMark, newTop, editor2, 2000);

    expect(sc?.dl).toBe(2000);
    expect(markOf(sc)).toBeUndefined();
  });

  it('creates marks with the undecorated fragment text when repeat expansion changes the slides', () => {
    const oldTop = makeTop(['раз два.']);
    const newTop = makeTop(['раз два.'], undefined, { r: 2 });
    const oldSlide = firstSlideOf(oldTop, 0);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)?.[oldSlide.id]).toEqual({ t: 'Раз два.', au: 101 });
  });

  it('does not create marks for visually identical dash variants', () => {
    const oldTop = makeTop(['раз - два']);
    const newTop = makeTop(['раз — два']);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)).toBeUndefined();
  });

  it('does not create marks when text differs only by comNbsp and a plain space', () => {
    const oldTop = makeTop(['раз_два']);
    const newTop = makeTop(['раз два']);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc)).toBeUndefined();
  });

  it('keeps a legacy raw-t mark with stale x when the song gets its next tracked edit', () => {
    const oldTop = makeTop(['целевой слайд']);
    const oldSlide = firstSlideOf(oldTop, 0);
    const legacySc = {
      0: { [oldSlide.id]: { t: 'целевой слайд', x: 'Старый недекорированный', au: editor1 } },
    };
    const oldTopWithLegacyMark: IExportableCom = { ...oldTop, sc: legacySc };
    const newTop = makeTop(['//_целевой слайд_\\\\']);

    const sc = takeComSlideChangesUpdate(oldTopWithLegacyMark, newTop, editor2, 2000);

    expect(sc?.dl).toBe(2000);
    const mark = markOf(sc)?.[oldSlide.id];
    expect(mark).toEqual({ t: 'целевой слайд', au: 101 });
    expect(mark).not.toHaveProperty('x');
  });

  it('stores namespace marks independently', () => {
    const oldTop = makeTop(['раз два три'], [{ 1: '-2' }]);
    const newTop = makeTop(['один два три'], [{ 1: '-2' }]);
    const oldSlides0 = takeComSlidesForNameSpace(oldTop, 0);
    const oldSlides1 = takeComSlidesForNameSpace(oldTop, 1);

    const sc = takeComSlideChangesUpdate(oldTop, newTop, editor1, 1000);

    expect(markOf(sc, 0)).toEqual({ [oldSlides0[0].id]: { t: 'Раз', au: 101 } });
    expect(markOf(sc, 1)).toEqual({ [oldSlides1[0].id]: { t: 'Раз два три', au: 101 } });
    expect(oldSlides0[0].text).not.toBe(oldSlides1[0].text);
  });

  it('removes namespace marks when each namespace returns to its initial text', () => {
    const oldTop = makeTop(['раз два три'], [{ 1: '-2' }]);
    const changedTop = makeTop(['один два три'], [{ 1: '-2' }]);

    const sc = takeComSlideChangesUpdate(oldTop, changedTop, editor1, 1000);
    expect(markOf(sc, 0)).toBeTruthy();
    expect(markOf(sc, 1)).toBeTruthy();

    const backSc = takeComSlideChangesUpdate(withSc(changedTop, sc), oldTop, editor2, 2000);
    expect(backSc).toBeTruthy();
    expect(markOf(backSc, 0)).toBeUndefined();
    expect(markOf(backSc, 1)).toBeUndefined();
  });
});
