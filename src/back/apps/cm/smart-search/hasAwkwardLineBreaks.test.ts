import { describe, expect, it } from 'vitest';
import { IExportableCom, Langi } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { hasAwkwardLineBreaks } from './hasAwkwardLineBreaks';
import { takeAwkwardLineBreaksResult } from './takeAwkwardLineBreaksResult';

const localeStub = { [DynLocaleKey.CmComKind]: {} } as unknown as LocaleDynamic<Langi>;
CmComOrders.getLangLocales = () => localeStub;

let comwi = 1700000000001;

const makeCom = (texts: string[], nl?: Record<number, string>[], r?: unknown) =>
  new CmCom(
    {
      w: comwi++,
      m: 1,
      n: 'Тест',
      l: Langi.Ru,
      t: texts,
      c: [],
      o: texts.map((_, texti) => ({ w: texti + 1, k: CmComBlockKindKey.One, t: texti, r })),
      nl,
    } as unknown as IExportableCom,
    null,
    null,
    Bool.False,
  );

const matches = (texts: string[], nl?: Record<number, string>[], r?: unknown) =>
  hasAwkwardLineBreaks(makeCom(texts, nl, r));

describe('hasAwkwardLineBreaks', () => {
  it('matches a visible nl break right after a small word', () => {
    expect(matches(['мы с тобой'], [{ 1: '3' }])).toBe(true);
  });

  it('does not match a line ending with a small word when there is no nl config', () => {
    expect(matches(['я не'])).toBe(false);
  });

  it('does not match a line whose last small word has no configured break after it', () => {
    expect(matches(['Но разве'])).toBe(false);
    expect(matches(['Но не'], [{ 1: '2' }])).toBe(false);
    expect(matches(['Но не', 'мы идём домой'], [{ 2: '2' }])).toBe(false);
  });

  it('does not match a clean com that has nl config', () => {
    expect(matches(['мы идём домой'], [{ 1: '2' }])).toBe(false);
  });

  it('does not match a small word strictly inside a slide segment', () => {
    expect(matches(['мы с тобой идём домой'], [{ 1: '5' }])).toBe(false);
  });

  it('ignores the natural remainder after a configured break', () => {
    expect(matches(['мы с тобой не'], [{ 1: '2' }])).toBe(false);
    expect(matches(['мы с тобой не'], [{ 1: '3' }])).toBe(true);
  });

  it('normalizes punctuation around a small word before a visible break', () => {
    expect(matches(['идём под, небо'], [{ 1: '3' }])).toBe(true);
    expect(matches(['смотри на. небо'], [{ 1: '3' }])).toBe(true);
  });

  it('does not match a small word that forms a single-word piece', () => {
    expect(matches(['Да,'])).toBe(false);
    expect(matches(['не домой'], [{ 1: '2' }])).toBe(false);
  });

  it('matches a three-word piece ending with a small word before a visible break', () => {
    expect(matches(['И если под небо'], [{ 1: '4' }])).toBe(true);
    expect(matches(['И если под'], [{ 1: '4' }])).toBe(false);
  });

  it('ignores an awkward break that exists only in a never-rendered nl[0]', () => {
    expect(matches(['мы с тобой'], [{ 1: '3' }, { 1: '2' }])).toBe(false);
  });

  it('falls back to nl[0] when nl[1] does not exist', () => {
    expect(matches(['мы с тобой'], [{ 1: '3' }])).toBe(true);
  });

  it('matches an awkward break that exists only in the second repeat variant', () => {
    expect(matches(['мы с тобой\nидём прочь'], [{ 1: '5/3 0' }], 2)).toBe(true);
  });

  it('skips a beyond-end piece but still shifts the window for the next entry', () => {
    expect(matches(['мы с не'], [{ 1: '43' }])).toBe(false);
  });

  it('does not match a non-monotonic config where pieces are empty slices', () => {
    expect(matches(['мы не поём'], [{ 1: '53' }])).toBe(false);
  });
});

describe('takeAwkwardLineBreaksResult', () => {
  it('fills query only for matched coms with the namespace to open', () => {
    const withNl1 = makeCom(['мы с тобой'], [{ 1: '2' }, { 1: '3' }]);
    const withNl0Only = makeCom(['мы с тобой'], [{ 1: '3' }]);
    const clean = makeCom(['мы идём домой'], [{ 1: '2' }]);

    const result = takeAwkwardLineBreaksResult([withNl1.top, withNl0Only.top, clean.top]);

    expect(result).toEqual({
      comws: [withNl1.wid, withNl0Only.wid],
      query: {
        [withNl1.wid]: 'nl=1',
        [withNl0Only.wid]: 'nl=0',
      },
    });
  });

  it('omits query when there are no matched coms', () => {
    const clean = makeCom(['мы идём домой'], [{ 1: '2' }]);

    expect(takeAwkwardLineBreaksResult([clean.top])).toEqual({ comws: [] });
  });
});
