import { render } from '@testing-library/react';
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

  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never;

  Element.prototype.scrollIntoView = () => {};
});

vi.mock('$cm/shared/state', async () => {
  const { atom } = await import('atomaric');

  return { cmShowChordedSlideModeAtom: atom(0 as CmBroadcastShowChordedSlideMode, 'cm:showChordedSlideMode') };
});

vi.mock('$cm/shared/lib/broadcast', () => ({
  useCmBroadcastUpdateCurrentConfig: () => () => {},
}));

vi.mock('#features/ElectronWorkDir/lib/useFontFileDrop', () => ({
  useFontFileDrop: () => ({ isFileDragOver: false, dropTargetProps: {} }),
}));

vi.mock('#features/broadcast/complect/hooks/useBroadcastBackgroundNode', () => ({
  useBroadcastBackgroundNode: () => null,
}));

vi.mock('#features/broadcast/complect/position/Position', () => ({
  ScreenTranslateCurrentPositionConfigurators: () => null,
}));

vi.mock('#features/broadcast/controls/ControllPanel', () => ({
  ScreenBroadcastControlPanel: () => null,
}));

vi.mock('x/my-files', () => ({
  useApplyScreenFontFamilyEffect: () => {},
  useMyFileNode: () => null,
}));

vi.mock('x/my-files/shared/utils/applyFontFamilyFromMyFiles', () => ({
  takeMyFileFontFamily: (fileId: number | string) => `font-${fileId}`,
  applyFontFamilyFromMyFiles: async () => true,
}));

const { slidesContextValue } = vi.hoisted(() => ({ slidesContextValue: { current: null as never } }));

vi.mock('$cm/features/broadcast', () => ({
  useCmBroadcastSlidesContext: () => slidesContextValue.current,
}));

import { CmBroadcastShowChordedSlideMode } from '#shared/model/cm/Cm.model';
import { HorizontalDirection } from '#shared/model/Direction';
import { CmBroadcastSlideLine } from '$cm/features/BroadcastSlideLine';
import { cmShowChordedSlideModeAtom } from '$cm/shared/state';
import { cmBroadcastDefaultConfig } from '$cm/shared/const/broadcast';
import { CmComLinei, CmComNewlinerRepeati, CmComNewlinerWordi, CmComOrderWid } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { cmBroadcastSubConfigNext } from '../const/defaults';
import { CmBroadcastScreen } from './Screen';

const makeSlide = (ordw: number, linei: number, wordi: number, text: string): CmBroadcastMonolineSlide => {
  const id = makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    null,
    wordi as CmComNewlinerWordi,
  );

  return {
    _id: id,
    id,
    ids: new Set([id]),
    ord: { wid: ordw, isChBlock: () => false } as never,
    lines: [text],
    text,
    linei: linei as CmComLinei,
    repeati: 0 as CmComNewlinerRepeati,
    wordi: wordi as CmComNewlinerWordi,
    fromLinei: linei as CmComLinei,
    toLinei: (linei + 1) as CmComLinei,
  };
};

describe('CmBroadcastScreen', () => {
  beforeEach(() => {
    slidesContextValue.current = null as never;
    cmShowChordedSlideModeAtom.set(CmBroadcastShowChordedSlideMode.Show);
  });

  it('renders a fragmented line element for each line of a multi-line slide', () => {
    const { container } = render(
      <CmBroadcastScreen
        win={window}
        cmConfig={{ ...cmBroadcastDefaultConfig }}
        html={['Первая строка', 'раз два']}
        nextText=""
        isVisible
        freshSlideKey="slide-0"
        slideSwitchDir={HorizontalDirection.LeftToRight}
      />,
    );

    const lineNodes = [...container.querySelectorAll<HTMLElement>('.fragmented-slide-line')];

    expect(lineNodes.map(node => [node.getAttribute('fragmented-slide-linei'), node.textContent])).toEqual([
      ['0', 'Первая строка'],
      ['1', 'раз два'],
      ['0', 'Первая строка'],
      ['1', 'раз два'],
    ]);
    expect(container.querySelector('#broadcast-window-slidei-0')).toBeNull();
  });

  it('renders the next slide text in the sub-screen', () => {
    const { container } = render(
      <CmBroadcastScreen
        win={window}
        cmConfig={{ ...cmBroadcastDefaultConfig, subs: { next: cmBroadcastSubConfigNext } }}
        html={['Первая строка', 'раз два']}
        nextText="Следующий слайд"
        isVisible
        freshSlideKey="slide-0"
        slideSwitchDir={HorizontalDirection.LeftToRight}
      />,
    );

    const nextTextNodes = [...container.querySelectorAll<HTMLElement>('div')].filter(
      node => node.textContent === 'Следующий слайд',
    );

    expect(nextTextNodes).toHaveLength(2);
  });

  it('renders the current slide line id alongside the screen', () => {
    const firstSlide = makeSlide(11, 0, 0, 'Первый слайд');
    const secondSlide = makeSlide(11, 0, 1, 'Второй слайд');

    slidesContextValue.current = {
      slides: [firstSlide, secondSlide],
      html: 'Первый слайд',
      nextHtml: 'Второй слайд',
      hash: '_ПЕРВЫЙ СЛАЙД',
      slidei: 1,
      nextSlidei: 2,
      slideId: secondSlide.id,
      toSlide: () => {},
      setSlidei: () => {},
    } as never;

    const { container } = render(
      <>
        <CmBroadcastScreen
          win={window}
          cmConfig={{ ...cmBroadcastDefaultConfig }}
          html="Первый слайд"
          nextText=""
          isVisible
          freshSlideKey="slide-1"
          slideSwitchDir={HorizontalDirection.LeftToRight}
        />
        <CmBroadcastSlideLine topNode={() => null} />
      </>,
    );

    const currentSlideNode = container.querySelector<HTMLElement>('#broadcast-window-slidei-1');

    expect(currentSlideNode).not.toBeNull();
    expect(currentSlideNode?.textContent).toContain('Второй слайд');
    expect(container.querySelector('#broadcast-window-slidei-0')).not.toBeNull();
  });
});
