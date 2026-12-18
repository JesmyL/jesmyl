import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CmComLinei,
  CmComNewlinerRepeati,
  CmComNewlinerStrConfig,
  CmComNewlinerWordi,
  CmComOrderWid,
  IExportableCom,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { cmEditComServerTsjrpcNewlines } from './newlines';

const modifierStore = vi.hoisted(() => ({ com: null as IExportableCom | null }));

type ModifierMapper = (com: IExportableCom, props: unknown, tool: unknown) => unknown;

vi.mock('./lib/modifiers', () => ({
  modifyCom: (_rights: unknown, mapper: ModifierMapper) => async (props: unknown, tool: unknown) =>
    mapper(modifierStore.com as IExportableCom, props, tool),
}));

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.One]: 'Куплет',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const makeCom = () =>
  ({
    w: 1700000000001,
    m: 1,
    n: 'Тест',
    l: Langi.Ru,
    t: ['общая строка текст', 'общая строка текст', 'общая строка текст'],
    c: [],
    o: [1, 2, 3].map(w => ({ w, k: CmComBlockKindKey.One, t: w - 1 })),
  }) as unknown as IExportableCom;

const slidesOf = (slides: ReturnType<CmCom['makeExpandSlides']>, ordw: number) =>
  slides.filter(slide => (slide.ord.wid as number) === ordw);

describe('cmEditComServerTsjrpcNewlines', () => {
  afterEach(() => {
    vi.useRealTimers();
    modifierStore.com = null;
  });

  it('writes the split to the edited line own slot when the first occurrence has an empty split', async () => {
    vi.useFakeTimers();

    const com = makeCom();
    modifierStore.com = com;

    await cmEditComServerTsjrpcNewlines().switchNLBr_v1(
      {
        comw: com.w,
        ordw: 3 as CmComOrderWid,
        linei: 0 as CmComLinei,
        repeati: 0 as CmComNewlinerRepeati,
        wordi: 2 as CmComNewlinerWordi,
        spacei: 0,
      },
      {} as never,
    );

    expect(com.nl).toEqual([{ 3: '-2' }]);

    const slides = new CmCom(com, null, null, Bool.False).makeExpandSlides([0], true, undefined);

    expect(slidesOf(slides, 1)).toHaveLength(1);
    expect(slidesOf(slides, 1)[0].lines).toEqual(['Общая строка текст']);
    expect(slidesOf(slides, 2)).toHaveLength(1);
    expect(slidesOf(slides, 2)[0].lines).toEqual(['Общая строка текст']);
    expect(slidesOf(slides, 3).map(slide => slide.lines)).toEqual([['Общая'], ['строка текст']]);
  });

  it('seeds the full per-line config from nl[0] fallback when writing switchNLBr_v1 to nl[1]', async () => {
    vi.useFakeTimers();

    const com = makeCom();
    const ordw = 3 as CmComOrderWid;
    com.nl = [{ [ordw]: '-2' as CmComNewlinerStrConfig.whole }];
    modifierStore.com = com;

    await cmEditComServerTsjrpcNewlines().switchNLBr_v1(
      {
        comw: com.w,
        ordw,
        linei: 0 as CmComLinei,
        repeati: 0 as CmComNewlinerRepeati,
        wordi: 3 as CmComNewlinerWordi,
        spacei: 1,
      },
      {} as never,
    );

    expect(com.nl?.[0]).toEqual({ 3: '-2' });
    expect(com.nl?.[1]).toEqual({ 3: '-2-3' });

    const slides = new CmCom(com, null, null, Bool.False).makeExpandSlides([1], true, undefined);

    expect(slidesOf(slides, 3).map(slide => slide.lines)).toEqual([['Общая'], ['строка'], ['текст']]);
  });

  it('keeps nl[0] intact and removes empty nl[1] shell after switchNLWord_v1 and removeNL_v1 with spacei=1', async () => {
    vi.useFakeTimers();

    const ordw = 3 as CmComOrderWid;

    for (const method of ['switchNLWord_v1', 'removeNL_v1'] as const) {
      const com = makeCom();
      com.nl = [{ [ordw]: '-2' as CmComNewlinerStrConfig.whole }];
      modifierStore.com = com;

      if (method === 'switchNLWord_v1') {
        await cmEditComServerTsjrpcNewlines().switchNLWord_v1(
          {
            comw: com.w,
            ordw,
            linei: 0 as CmComLinei,
            repeati: 0 as CmComNewlinerRepeati,
            wordi: 2 as CmComNewlinerWordi,
            spacei: 1,
          },
          {} as never,
        );
      } else {
        await cmEditComServerTsjrpcNewlines().removeNL_v1(
          {
            comw: com.w,
            ordw,
            linei: 0 as CmComLinei,
            repeati: null,
            spacei: 1,
          },
          {} as never,
        );
      }

      expect(com.nl).toEqual([{ [ordw]: '-2' }]);
      expect(com.nl?.[1]).toBeUndefined();

      const slides = new CmCom(com, null, null, Bool.False).makeExpandSlides([1, 0], true, undefined);

      expect(slidesOf(slides, ordw).map(slide => slide.lines)).toEqual([['Общая'], ['строка текст']]);
    }
  });
});
