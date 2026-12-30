import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import {
  CmComLineiZero,
  CmComMod,
  CmComNewlinerRepeatiZero,
  CmComNewlinerWordiZero,
  CmComOrderWidZero,
  CmComWidZero,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { incrementNumber, setSharedPolyfills } from 'shared/utils';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement/preview';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastSlideChangeModal } from './BroadcastSlideChangeModal';
import { CmEditorComTabBroadcastSlideChangeModalContent } from './BroadcastSlideChangeModalContent';
import { CmEditorComTabBroadcastSlideChangeModalMode } from './BroadcastSlideChangeModalMode.enum';

vi.mock('#basis/locale', () => ({
  translateEditorBase: (key: number, params?: { u?: string }) => `${key}${params?.u ? `:${params.u}` : ''}`,
}));
vi.mock('shared/utils/cm/com/textReplacement/preview', () => ({
  makeCmComRpPreviewSegments: vi.fn(() => null),
}));
vi.mock('./BroadcastRpText', async () => {
  const { createElement } = await import('react');
  return { CmEditorComTabBroadcastRpText: ({ text }: { text: string }) => createElement('div', null, text) };
});
vi.mock('#shared/ui/modal', async () => {
  const { createElement } = await import('react');
  return {
    ModalHeader: ({ children }: { children?: ReactNode }) => createElement('header', null, children),
    ModalFooter: ({ children }: { children?: ReactNode }) => createElement('footer', null, children),
  };
});
vi.mock('$cm/shared/state', () => ({
  useCmUsersDisplayInfo: () => ({
    byId: new Map([[7, { id: 7, l: 'ivan', uauth: { fio: 'Иван' } }]]),
    byLogin: new Map(),
  }),
}));
vi.mock('$cm+editor/shared/classes/EditableCom', () => ({
  EditableCom: class {
    top: { w?: unknown };
    wid: unknown;

    constructor(top: { w?: unknown }) {
      this.top = top;
      this.wid = top.w;
    }
  },
}));
vi.mock('./BroadcastSlideChangeModalBody', () => ({ CmEditorComTabBroadcastSlideChangeModalBody: () => null }));
vi.mock('./BroadcastSlideChangeRemoveButton', () => ({
  CmEditorComTabBroadcastSlideChangeRemoveButton: () => null,
}));

setSharedPolyfills();

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: ['Новый текст'], c: [] },
  null,
  null,
  Bool.False,
);
const wid = incrementNumber(CmComOrderWidZero, 1);
const ord = new CmComOrder({ top: { w: wid, t: 0 }, header: () => '' }, stubCom);
const strId = makeCmBroadcastMonolineSlideOrdLineStrId(
  wid,
  CmComLineiZero,
  CmComNewlinerRepeatiZero,
  CmComNewlinerWordiZero,
);
const slide: CmBroadcastMonolineSlide = {
  _id: strId,
  id: strId,
  ids: new Set([strId]),
  ord,
  lines: ['Новый текст'],
  text: 'Новый текст',
  linei: CmComLineiZero,
  repeati: CmComNewlinerRepeatiZero,
  wordi: CmComNewlinerWordiZero,
  fromLinei: CmComLineiZero,
  toLinei: CmComLineiZero,
};
const makeMark = (raw: unknown) => {
  const mark = takeCmComSlideChangesMarks(normalizeCmComSlideChanges({ 0: { [strId]: raw } }), 0)[strId];
  if (!mark) throw 'Mark is missing';
  return mark;
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('CmEditorComTabBroadcastSlideChangeModalContent', () => {
  it('compares mark.t directly with the current undecorated text in diff mode', () => {
    const { container } = render(
      createElement(CmEditorComTabBroadcastSlideChangeModalContent, {
        mark: makeMark({ t: 'старый текст', au: 7 }),
        newSlide: slide,
        mode: CmEditorComTabBroadcastSlideChangeModalMode.Diff,
      }),
    );

    expect(makeCmComRpPreviewSegments).toHaveBeenCalledWith('старый текст', 'старый текст', 'Новый текст');
    expect(container.textContent).toContain('Новый текст');
  });

  it('shows mark.t and current undecorated text directly in before-after mode', () => {
    const { container } = render(
      createElement(CmEditorComTabBroadcastSlideChangeModalContent, {
        mark: makeMark({ t: 'старый текст', au: 7 }),
        newSlide: slide,
        mode: CmEditorComTabBroadcastSlideChangeModalMode.BeforeAfter,
      }),
    );

    expect(container.textContent).toContain('старый текст');
    expect(container.textContent).toContain('Новый текст');
  });

  it('shows raw mark.t as-is in original mode', () => {
    const { container } = render(
      createElement(CmEditorComTabBroadcastSlideChangeModalContent, {
        mark: makeMark({ t: 'старый текст', au: 7 }),
        newSlide: slide,
        mode: CmEditorComTabBroadcastSlideChangeModalMode.Original,
      }),
    );

    expect(container.textContent).toContain('старый текст');
  });

  it('ignores legacy mark.x and uses mark.t', () => {
    const { container } = render(
      createElement(CmEditorComTabBroadcastSlideChangeModalContent, {
        mark: makeMark({ t: 'Исходный текст', x: 'старый недекорированный', au: 7 }),
        newSlide: slide,
        mode: CmEditorComTabBroadcastSlideChangeModalMode.BeforeAfter,
      }),
    );

    expect(container.textContent).toContain('Исходный текст');
    expect(container.textContent).not.toContain('Старый недекорированный');
  });
});

describe('CmEditorComTabBroadcastSlideChangeModal author line', () => {
  const comTop = { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] };

  const renderModal = (rawMark: unknown) =>
    render(
      createElement(CmEditorComTabBroadcastSlideChangeModal, {
        ccom: new EditableCom(comTop, null, null, Bool.False),
        slides: [slide],
        nameSpacei: 0,
        strId,
        mark: makeMark(rawMark),
        onClose: () => {},
      }),
    );

  it('shows the resolved author for a numeric author id', () => {
    const { container } = renderModal({ t: 'Старый текст', au: 7 });

    expect(container.querySelector('header')?.textContent).toContain('Иван');
  });

  it('hides the author line for a string login author and for an unresolved id', () => {
    expect(renderModal({ t: 'Старый текст', au: 'editor' }).container.querySelector('header')).toBeNull();
    expect(renderModal({ t: 'Старый текст', au: 999 }).container.querySelector('header')).toBeNull();
  });
});
