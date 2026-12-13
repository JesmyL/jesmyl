import { act, fireEvent, render } from '@testing-library/react';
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

const { setRepeats } = vi.hoisted(() => ({ setRepeats: vi.fn(async () => 1) }));

vi.mock('#basis/lib/useCheckUserAccessRightsInScope', () => ({
  useCheckUserAccessRightsInScope: () => () => true,
}));

vi.mock('#basis/locale', () => ({
  translateEditorBase: (key: number) => `${key}`,
  translateBase: () => '',
}));

vi.mock('#shared/ui/modal', () => ({
  useConfirm: () => async () => true,
  makeToastKOMoodConfig: () => ({}),
}));

vi.mock('#shared/ui/the-icon/IconLoading', () => ({
  TheIconLoading: () => null,
  StyledLoadingSpinner: () => null,
}));

vi.mock('#shared/ui/the-icon/LazyIcon', () => ({ LazyIcon: () => null }));

vi.mock('sonner', () => ({ toast: vi.fn() }));

vi.mock('$cm/ext', async () => {
  const { CmComOrderLine } = await import('$cm/entities/com-order-line');
  const { TheCmComOrder } = await import('$cm/entities/com-order/ui/TheOrder');

  return {
    CmComOrderLine,
    TheCmComOrder,
    useCmComPinchFontSize: () => ({ fontSize: 14, ref: { current: null } }),
  };
});

vi.mock('$cm+editor/shared/lib/cm-editor.tsjrpc.methods', () => ({
  cmEditComOrderClientTsjrpcMethods: {
    setRepeats_v1: setRepeats,
    clearOwnRepeats: vi.fn(),
    removeRepeats: vi.fn(),
  },
}));

import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { Langi, type IExportableCom } from 'shared/api';
import { Bool } from 'shared/enums';
import { cmEditorTabComRepeatsOnLoadAtom, cmEditorTabComRepeatsStateAtom } from '../state/atoms';
import { CmEditorTabComRepeats } from './Tab';

const comw = 1234567890000;
const ordw = 11;

const makeCom = () =>
  new EditableCom(
    {
      w: comw as never,
      n: 'Тестовый ком',
      l: Langi.Ru,
      m: 1234567890000 as never,
      t: ['первая строка текста\nвторая строка текста\nтретья строка текста\nчетвёртая строка текста'],
      c: ['A'],
      o: [{ c: 0, t: 0, w: ordw as never }],
    } as IExportableCom,
    null,
    null,
    Bool.False,
  );

const takeWordSpan = (container: HTMLElement, linei: number, wordi: number) =>
  container.querySelector(`[ord-linei="${linei}"] [line-wordi="${wordi}"]`)!;

const clickSpan = async (span: Element) => {
  await act(async () => {
    fireEvent.click(span);
  });
};

describe('CmEditorTabComRepeats finish word click', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    cmEditorTabComRepeatsStateAtom.reset();
    cmEditorTabComRepeatsStateAtom.do.reComw(comw as never);
    cmEditorTabComRepeatsOnLoadAtom.reset();

    await Promise.resolve();
  });

  it('writes an inner diapason when the finish word is below the start in the same block', async () => {
    const com = makeCom();
    const { container } = render(<CmEditorTabComRepeats ccom={com} />);
    await act(async () => {});

    await clickSpan(takeWordSpan(container, 0, 1));

    expect(cmEditorTabComRepeatsStateAtom.get().start).not.toBeNull();
    expect(container.firstElementChild?.className).toContain('active');
    expect(container.querySelectorAll('[data-slot="button"]').length).toBeGreaterThan(0);
    expect(container.querySelector('.z-1300')?.classList.contains('hidden')).toBe(false);

    const finishSpan = takeWordSpan(container, 3, 1);
    expect(finishSpan.className).not.toContain('inactive-word');

    await clickSpan(finishSpan);

    expect(setRepeats).toHaveBeenCalledTimes(1);
    expect(setRepeats).toHaveBeenCalledWith({
      comw,
      upd: { [ordw]: { '0:1-3:1': 2 } },
    });
    expect(cmEditorTabComRepeatsStateAtom.get().start).toBeNull();
  });

  it('keeps the diapason when the orders are rebuilt between the clicks', async () => {
    const com = makeCom();
    const { container, rerender } = render(<CmEditorTabComRepeats ccom={com} />);
    await act(async () => {});

    await clickSpan(takeWordSpan(container, 0, 1));

    expect(cmEditorTabComRepeatsStateAtom.get().start).not.toBeNull();

    com.setOrders();
    rerender(<CmEditorTabComRepeats ccom={com} />);
    await act(async () => {});

    await clickSpan(takeWordSpan(container, 3, 1));

    expect(setRepeats).toHaveBeenCalledTimes(1);
    expect(setRepeats).toHaveBeenCalledWith({
      comw,
      upd: { [ordw]: { '0:1-3:1': 2 } },
    });
  });
});
