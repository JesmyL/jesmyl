import { act, render } from '@testing-library/react';
import { AtomaricLocalStorage, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

vi.hoisted(() => {
  window.matchMedia = () =>
    ({
      matches: false,
      media: '',
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
});

const { useCmComCurrentPartsMock } = vi.hoisted(() => ({ useCmComCurrentPartsMock: vi.fn() }));

vi.mock('$cm/ext', () => ({ useCmComCurrentParts: useCmComCurrentPartsMock }));

vi.mock('$cm/entities/broadcast', async () => {
  const { atom } = await import('atomaric');

  return {
    cmBroadcastCurrentNameSpaceiAtom: atom(1, 'broadcast:nameSpacei'),
    cmBroadcastCurrentSlideiAtom: atom(
      { comw: null, slidei: 0, slideId: null } as {
        comw: CmComWid | nil;
        slidei: number;
        slideId: CmBroadcastMonolineSlideOrdStrId | nil;
      },
      'broadcast:slidei',
    ),
    cmBroadcastSwitchBlockDirectionAtom: atom(0 as HorizontalDirection),
  };
});

vi.mock('$cm/shared/state', async () => {
  const { atom } = await import('atomaric');

  return { cmShowChordedSlideModeAtom: atom(0 as CmBroadcastShowChordedSlideMode, 'cm:showChordedSlideMode') };
});

vi.mock('$cm/shared/state/broadcast.atoms', async () => {
  const { atom } = await import('atomaric');

  return { cmPlayerBroadcastAudioSrcAtom: atom(null) };
});

import { HorizontalDirection } from '#shared/model/Direction';
import { CmBroadcastShowChordedSlideMode } from '#shared/model/cm/Cm.model';
import {
  cmBroadcastCurrentNameSpaceiAtom,
  cmBroadcastCurrentSlideiAtom,
  cmBroadcastSwitchBlockDirectionAtom,
} from '$cm/entities/broadcast';
import { cmShowChordedSlideModeAtom } from '$cm/shared/state';
import {
  CmAudioTail,
  CmComMod,
  CmComNewlinerStrConfig,
  CmComOrderWid,
  CmComWid,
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
import { takeCmComNamespaceSlides } from 'shared/utils/cm/com/takeCmComNamespaceSlides.utils';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { CmBroadcastSlidesContextState } from '../model/slides';
import { useCmBroadcastSlidesContext } from '../state/slides';
import { CmBroadcastSlidesContext } from './SlidesContext';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.Enter]: 'Вступление',
    [CmComBlockKindKey.One]: 'Куплет',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const comw = 1517836994000 as CmComWid;
const verse1Ordw = 11 as CmComOrderWid;
const verse2Ordw = 22 as CmComOrderWid;
const chordOrdw = 33 as CmComOrderWid;
const tail12d = '12d' as CmAudioTail;

const makeTop = (isChordInMiddle: boolean): IExportableCom => ({
  w: comw,
  n: 'Тестовая трансляция',
  l: Langi.Ru,
  m: CmComMod.def,
  al: [tail12d],
  rp: [['/(били) ею/i', '$1тростью', `o=${verse2Ordw}&s`]],
  t: ['первая строка раз два', 'били ею\nв храме'],
  nl: [
    {
      [verse1Ordw]: '-3' as CmComNewlinerStrConfig.whole,
      [verse2Ordw]: ' -1' as CmComNewlinerStrConfig.whole,
    },
  ],
  o: isChordInMiddle
    ? [
        { c: 0, k: CmComBlockKindKey.One, t: 0, w: verse1Ordw },
        { c: 0, k: CmComBlockKindKey.Enter, w: chordOrdw },
        { c: 0, k: CmComBlockKindKey.One, t: 1, w: verse2Ordw },
      ]
    : [
        { c: 0, k: CmComBlockKindKey.One, t: 0, w: verse1Ordw },
        { c: 0, k: CmComBlockKindKey.One, t: 1, w: verse2Ordw },
        { c: 0, k: CmComBlockKindKey.Enter, w: chordOrdw },
      ],
  c: [],
});

let top = makeTop(false);
let slidesState: CmBroadcastSlidesContextState | null = null;

const SlidesProbe = () => {
  slidesState = useCmBroadcastSlidesContext();

  return <div data-testid="slides-probe">{slidesState.html}</div>;
};

const renderSlides = () =>
  render(
    <CmBroadcastSlidesContext textCase={TextCase.AsIs}>
      <SlidesProbe />
    </CmBroadcastSlidesContext>,
  );

const takeState = () => slidesState!;

describe('CmBroadcastSlidesContext', () => {
  beforeEach(() => {
    top = makeTop(false);
    slidesState = null;
    useCmComCurrentPartsMock.mockReset();
    useCmComCurrentPartsMock.mockReturnValue({ icom: top, schIntp: null, fix: null });
    cmBroadcastCurrentNameSpaceiAtom.set(1);
    cmBroadcastCurrentSlideiAtom.set({ comw, slidei: 0, slideId: null });
    cmBroadcastSwitchBlockDirectionAtom.set(HorizontalDirection.Center);
    cmShowChordedSlideModeAtom.set(CmBroadcastShowChordedSlideMode.Show);
  });

  it('builds the replaced slides and exposes the first slide of the seeded atom', () => {
    const expanded = takeCmComNamespaceSlides(new CmCom(top, null, null, Bool.False), 1, null);

    expect(expanded.map(slide => slide.text)).toEqual(['Первая строка', 'раз два', 'Били ею', 'в храме', 'Вступление']);

    renderSlides();
    const state = takeState();

    expect(state.slides).toHaveLength(5);
    expect(state.slides.map(slide => slide?.text)).toEqual([
      'Первая строка',
      'раз два',
      'Билитростью',
      'в храме',
      'Вступление',
    ]);
    expect(state.slides.map(slide => slide?.id)).toEqual(['o11', 'o11w3', 'o22', 'o22l1', 'o33']);
    expect(state.slidei).toBe(0);
    expect(state.nextSlidei).toBe(1);
    expect(state.slideId).toBe('o11');
    expect(state.html).toBe('Первая строка');
    expect(state.nextHtml).toBe('раз два');
    expect(state.hash).toBe('_ПЕРВАЯ СТРОКА');
    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 0, slideId: null });
  });

  it('moves through toSlide in both directions and records the new slide id', async () => {
    renderSlides();

    await act(async () => takeState().toSlide(1));

    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 1, slideId: 'o11w3' });
    expect(takeState().slidei).toBe(1);
    expect(takeState().nextSlidei).toBe(2);
    expect(takeState().slideId).toBe('o11w3');
    expect(takeState().html).toBe('раз два');
    expect(takeState().nextHtml).toBe('Билитростью');
    expect(cmBroadcastSwitchBlockDirectionAtom.get()).toBe(HorizontalDirection.LeftToRight);

    await act(async () => takeState().toSlide(-1));

    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 0, slideId: 'o11' });
    expect(takeState().slidei).toBe(0);
    expect(takeState().slideId).toBe('o11');
    expect(takeState().html).toBe('Первая строка');
    expect(cmBroadcastSwitchBlockDirectionAtom.get()).toBe(HorizontalDirection.RightToLeft);
  });

  it('sets an arbitrary slide index and shows the chord slide in the shown mode', async () => {
    renderSlides();

    await act(async () => takeState().setSlidei(4));

    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 4, slideId: 'o33' });
    expect(takeState().slidei).toBe(4);
    expect(takeState().slideId).toBe('o33');
    expect(takeState().html).toBe('Вступление');
    expect(takeState().slides[4]?.ord.isChBlock()).toBe(true);
    expect(cmBroadcastSwitchBlockDirectionAtom.get()).toBe(HorizontalDirection.LeftToRight);

    await act(async () => takeState().setSlidei(0));

    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 0, slideId: 'o11' });
    expect(takeState().html).toBe('Первая строка');
    expect(cmBroadcastSwitchBlockDirectionAtom.get()).toBe(HorizontalDirection.RightToLeft);
  });

  it('falls back to the slide that owns the stored slide id', () => {
    cmBroadcastCurrentSlideiAtom.set({ comw, slidei: 2, slideId: 'o11w3' as CmBroadcastMonolineSlideOrdStrId });

    renderSlides();
    const state = takeState();

    expect(state.slidei).toBe(1);
    expect(state.slideId).toBe('o11w3');
    expect(state.html).toBe('раз два');
  });

  it('restores a stored slide id owned by a slide outside the neighbor fallback', () => {
    cmBroadcastCurrentSlideiAtom.set({ comw, slidei: 0, slideId: 'o22l1' as CmBroadcastMonolineSlideOrdStrId });

    renderSlides();
    const state = takeState();

    expect(state.slidei).toBe(3);
    expect(state.slideId).toBe('o22l1');
    expect(state.html).toBe('в храме');
  });

  it('skips the chord slide during hidden-chords navigation', async () => {
    top = makeTop(true);
    useCmComCurrentPartsMock.mockReturnValue({ icom: top, schIntp: null, fix: null });
    cmShowChordedSlideModeAtom.set(CmBroadcastShowChordedSlideMode.Hide);

    renderSlides();
    const state = takeState();

    expect(state.slides.map(slide => slide?.text)).toEqual([
      'Первая строка',
      'раз два',
      'Вступление',
      'Билитростью',
      'в храме',
      '',
    ]);
    expect(state.slides[2]?.ord.isChBlock()).toBe(true);

    await act(async () => takeState().toSlide(1));
    await act(async () => takeState().toSlide(1));

    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 3, slideId: 'o22' });
    expect(takeState().slidei).toBe(3);
    expect(takeState().html).toBe('Билитростью');

    await act(async () => takeState().toSlide(-1));

    expect(cmBroadcastCurrentSlideiAtom.get()).toEqual({ comw, slidei: 1, slideId: 'o11w3' });
    expect(takeState().slidei).toBe(1);
    expect(takeState().html).toBe('раз два');
    expect(cmBroadcastSwitchBlockDirectionAtom.get()).toBe(HorizontalDirection.RightToLeft);
  });
});
