import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { createElement } from 'react';
import type { ReactNode } from 'react';
import {
  CmComLineText,
  CmComLinei,
  CmComLineiZero,
  CmComMod,
  CmComNewlinerRepeati,
  CmComNewlinerRepeatiZero,
  CmComNewlinerSameiZero,
  CmComNewlinerWordi,
  CmComNewlinerWordiZero,
  CmComOrderWid,
  CmComOrderWidZero,
  CmComWidZero,
  IExportableCom,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrder } from 'shared/const/cm/order/Order';
import { Bool } from 'shared/enums';
import { CmBroadcastMonolineSlide, CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { incrementNumber, nagativeNumber, setSharedPolyfills } from 'shared/utils';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabComBroadcast } from '../ui/TabComBroadcast';
import {
  takeCmEditorComTabBroadcastLineChangePlacements,
  takeCmEditorComTabBroadcastSlideChangePlacements,
} from './BroadcastSlideChanges.utils';

const testState = vi.hoisted(() => {
  const state: {
    expandLines: CmBroadcastSlideLine[];
    lineSets: Map<CmBroadcastSlideLine, unknown>;
    slideChanges: unknown;
  } = {
    expandLines: [],
    lineSets: new Map(),
    slideChanges: null,
  };
  return state;
});

vi.mock('#basis/locale', () => ({
  translateEditorBase: (key: number) => `${key}`,
  translateBase: () => '',
}));
vi.mock('#basis/lib/useCheckUserAccessRights', () => ({
  useCheckUserAccessRights: () => () => true,
}));
vi.mock('#shared/components', async () => {
  const { createElement } = await import('react');
  return {
    Button: ({ children }: { children?: ReactNode }) => createElement('button', null, children),
  };
});
vi.mock('#shared/ui/fullscreen-content/FullContent', () => ({ FullContent: () => null }));
vi.mock('#shared/ui/WithAtom', () => ({ WithAtom: () => null }));
vi.mock('atomaric', () => ({ useAtomValue: () => 0 }));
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
vi.mock('$cm+editor/shared/lib/cm-editor.tsjrpc.methods', () => ({
  cmEditComClientTsjrpcMethods: {
    switchNLBr_v1: vi.fn(),
    switchNLWord_v1: vi.fn(),
    removeNL_v1: vi.fn(),
  },
}));
vi.mock('$cm+editor/shared/lib/useCmEditorComSrcSearchParam', () => ({
  useCmEditorComSrcSearchParam: () => ({ src: null, setSrc: () => {} }),
}));
vi.mock('$cm+editor/shared/lib/useCmEditorComSlideChanges', () => ({
  useCmEditorComSlideChanges: () => testState.slideChanges,
}));
vi.mock('$cm+editor/shared/lib/useNlSmallWords', () => ({ useNlSmallWords: () => [] }));
vi.mock('$cm/ext', () => ({
  cmBroadcastCurrentNameSpaceiAtom: {},
  CmBroadcastShowNlNameSpaceSelector: () => null,
}));
vi.mock('shared/utils/cm/com/takeCmComNamespaceSlides.utils', () => ({
  takeCmComNamespaceLines: () => ({
    expandLines: testState.expandLines,
    originalExpandLines: testState.expandLines,
  }),
  takeCmComNamespaceSlides: () => [],
}));
vi.mock('shared/utils/cm/com/takeCmComNewlinerLineSets.utils', () => ({
  takeCmComNewlinerLineSets: () => testState.lineSets,
}));
vi.mock('../lib/takeCmEditorComTabBroadcastNlSmallWordIndexes.utils', () => ({
  takeCmEditorComTabBroadcastNlSmallWordIndexes: () => new Set(),
}));
vi.mock('./BroadcastLineDiff.utils', () => ({
  makeCmEditorComTabBroadcastDiffLineWordSegmentsByTotalLinei: () => null,
}));
vi.mock('./BroadcastLineTrackCopies', () => ({
  CmEditorComTabBroadcastLineTrackCopies: () => null,
}));
vi.mock('./BroadcastRpText', () => ({ CmEditorComTabBroadcastRpText: () => null }));
vi.mock('./BroadcastTrackCopies.utils', () => ({
  makeCmEditorComTabBroadcastLineTrackCopies: () => ({}),
}));
vi.mock('./BroadcastSlidesPreview', () => ({
  CmEditorComTabBroadcastSlidesPreview: () => null,
}));
vi.mock('./BroadcastTrackSelector', () => ({
  CmEditorComTabBroadcastTrackSelector: () => null,
}));
vi.mock('./BroadcastLineSlideChangeMark', async () => {
  const { createElement } = await import('react');
  return {
    CmEditorComTabBroadcastLineSlideChangeMark: ({ strId }: { strId: string }) =>
      createElement('div', { 'data-mark': strId }, strId),
  };
});
vi.mock('../ui/TabComBroadcastCopyNL', () => ({
  CmEditorComTabComBroadcastCopyNL: () => null,
}));
vi.mock('../ui/rp/lib/rules', () => ({ cmEditorComTabRpEmptyRules: [] }));
vi.mock('../ui/rp/lib/useRpOptionSelection', () => ({
  useCmEditorComTabRpOptionSelection: () => [{}, () => {}],
}));
vi.mock('../ui/rp/lib/useRpOptionsStatuses', () => ({
  useCmEditorComTabRpOptionsStatuses: () => ({ statuses: [], isLoading: false }),
}));
vi.mock('../ui/rp/lib/useRpPreviewState', async () => {
  const { CmEditorComTabRpPreviewState } = await import('../ui/rp/lib/previewState.enum');
  return {
    useCmEditorComTabRpPreviewState: () => ({
      state: CmEditorComTabRpPreviewState.Original,
      cycleState: () => {},
    }),
  };
});

const stubCom = new CmCom(
  { n: '', w: CmComWidZero, m: CmComMod.def, l: Langi.Ru, t: [], c: [] },
  null,
  null,
  Bool.False,
);

const makeOrd = (wid: CmComOrderWid) => new CmComOrder({ top: { w: wid }, header: () => '' }, stubCom);

const makeLine = (wid: CmComOrderWid, linei: CmComLinei, repeati: CmComNewlinerRepeati): CmBroadcastSlideLine => ({
  ord: makeOrd(wid),
  line: CmComLineText.line1,
  blocki: 0,
  linei,
  repeati,
  totalLinei: linei,
});

const makeSlide = (wid: CmComOrderWid, linei: CmComLinei, repeati: CmComNewlinerRepeati): CmBroadcastMonolineSlide => {
  const id = makeCmBroadcastMonolineSlideOrdLineStrId(wid, linei, repeati, CmComNewlinerSameiZero);

  return {
    _id: id,
    id,
    ids: new Set([id]),
    ord: makeOrd(wid),
    lines: [],
    text: '',
    linei,
    repeati,
    samei: CmComNewlinerSameiZero,
    fromLinei: linei,
    toLinei: linei,
  };
};

const makeMarks = (strIds: string[]) =>
  takeCmComSlideChangesMarks(
    normalizeCmComSlideChanges({
      0: Object.fromEntries(strIds.map(strId => [strId, { t: 'old', x: 'Old', au: 7 }])),
    }),
    0,
  );

const wid506 = incrementNumber(CmComOrderWidZero, 5.06);
const wid604 = incrementNumber(CmComOrderWidZero, 6.04);
const linei0 = CmComLineiZero;
const linei1 = incrementNumber(CmComLineiZero, 1);
const repeati1 = incrementNumber(CmComNewlinerRepeatiZero, 1);

describe('takeCmEditorComTabBroadcastLineChangePlacements', () => {
  it('places fractional-wid line-start marks on their own lines as group starts, chunk marks on break positions, and stale marks by family', () => {
    const line0 = makeLine(wid506, linei0, repeati1);
    const line1 = makeLine(wid506, linei1, repeati1);
    const marks = makeMarks(['w5.06l0r1', 'w5.06l1r1', 'w5.06l1r1s1', 'w5.06l9r1', 'w6.04l0']);

    const placements = takeCmEditorComTabBroadcastLineChangePlacements([line0, line1], marks);

    expect(placements.lineStartByItem.get(line0)).toEqual(['w5.06l0r1']);
    expect(placements.lineStartByItem.get(line1)).toEqual(['w5.06l1r1']);
    expect(placements.aboveByItem.get(line1)).toEqual(['w5.06l1r1s1']);
    expect(placements.afterByItem.get(line1)).toEqual(['w5.06l9r1']);
    expect(placements.afterByItem.get(line0)).toBeUndefined();
    expect(placements.atEnd).toEqual(['w6.04l0']);
  });

  it('renders a line-start mark on its owning line group, never at the previous line tail', () => {
    const line0 = makeLine(wid506, linei0, repeati1);
    const line1 = makeLine(wid506, linei1, repeati1);
    const line2 = makeLine(wid506, incrementNumber(linei1, 1), repeati1);
    const marks = makeMarks(['w5.06l1r1', 'w5.06l2r1']);

    const placements = takeCmEditorComTabBroadcastLineChangePlacements([line0, line1, line2], marks);

    expect(placements.lineStartByItem.get(line1)).toEqual(['w5.06l1r1']);
    expect(placements.lineStartByItem.get(line2)).toEqual(['w5.06l2r1']);
    expect(placements.lineStartByItem.get(line0)).toBeUndefined();
    expect(placements.aboveByItem.size).toBe(0);
    expect(placements.afterByItem.size).toBe(0);
    expect(placements.atEnd).toEqual([]);
  });

  it('keeps repeat segments and fractional anchor wids in the group-start lookup', () => {
    const lineR1L0 = makeLine(wid506, linei0, repeati1);
    const lineR1L1 = makeLine(wid506, linei1, repeati1);
    const line604 = makeLine(wid604, linei0, CmComNewlinerRepeatiZero);
    const marks = makeMarks(['w5.06l0r1', 'w5.06l1r1s2', 'w6.04l0', 'w5.06l8r1']);

    const placements = takeCmEditorComTabBroadcastLineChangePlacements([lineR1L0, lineR1L1, line604], marks);

    expect(placements.lineStartByItem.get(lineR1L0)).toEqual(['w5.06l0r1']);
    expect(placements.lineStartByItem.get(line604)).toEqual(['w6.04l0']);
    expect(placements.aboveByItem.get(lineR1L1)).toEqual(['w5.06l1r1s2']);
    expect(placements.afterByItem.get(lineR1L1)).toEqual(['w5.06l8r1']);
    expect(placements.atEnd).toEqual([]);
  });
});

describe('takeCmEditorComTabBroadcastSlideChangePlacements', () => {
  it('places fractional-wid slide marks and groups stale marks by family', () => {
    const slide604 = makeSlide(wid604, linei0, CmComNewlinerRepeatiZero);
    const slide506 = makeSlide(wid506, linei1, repeati1);
    const marks = makeMarks(['w6.04l0', 'w5.06l1r1', 'w5.06l7r1']);

    const placements = takeCmEditorComTabBroadcastSlideChangePlacements([slide604, slide506], marks);

    expect(placements.aboveByItem.get(slide604)).toEqual(['w6.04l0']);
    expect(placements.aboveByItem.get(slide506)).toEqual(['w5.06l1r1']);
    expect(placements.afterByItem.get(slide506)).toEqual(['w5.06l7r1']);
    expect(placements.atEnd).toEqual([]);
  });
});

setSharedPolyfills();

const makeRenderOrd = (wid: CmComOrderWid) => new CmComOrder({ top: { w: wid, t: 0 }, header: () => '' }, stubCom);

const makeTextLine = (
  ord: CmComOrder,
  linei: CmComLinei,
  repeati: CmComNewlinerRepeati,
  line: CmComLineText,
): CmBroadcastSlideLine => ({
  ord,
  line,
  blocki: 0,
  linei,
  repeati,
  totalLinei: linei,
});

const negWordi = (n: number) => nagativeNumber(incrementNumber(CmComNewlinerWordiZero, n));

const makeResolvedSets = (currentSet: Set<CmComNewlinerWordi>, upperLine: string) => {
  const ownSet = new Set<CmComNewlinerWordi>();
  return { currentSet, ownSet, firstSet: undefined, holdSet: ownSet, upperLine };
};

const makeBroadcastCom = (
  marks: string[],
  expandLines: CmBroadcastSlideLine[],
  lineSets: Map<CmBroadcastSlideLine, unknown>,
) => {
  testState.expandLines = expandLines;
  testState.lineSets = lineSets;
  const sc = normalizeCmComSlideChanges({
    0: Object.fromEntries(marks.map(strId => [strId, { t: 'old', x: 'Old', au: 7 }])),
  });
  testState.slideChanges = sc;
  const comTop: IExportableCom = {
    n: '',
    w: CmComWidZero,
    m: CmComMod.def,
    l: Langi.Ru,
    t: [],
    c: [],
  };

  return new EditableCom(comTop, null, null, Bool.False);
};

const takeTokenFlow = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>('button, [data-mark]')]
    .map(el => el.getAttribute('data-mark') ?? el.textContent?.trim())
    .filter((token): token is string => !!token);

const takeMarkGroup = (container: HTMLElement, strId: string) =>
  container.querySelector(`[data-mark="${strId}"]`)?.closest('[upper-line]')?.getAttribute('upper-line');

describe('CmEditorComTabComBroadcast slide change marks', () => {
  it('renders line-start marks at the end of their own line group, never at the previous line tail', () => {
    const ord = makeRenderOrd(wid506);
    const line0 = makeTextLine(ord, linei0, repeati1, CmComLineText.line2);
    const line1 = makeTextLine(ord, linei1, repeati1, CmComLineText.line3);
    const lineSets = new Map<CmBroadcastSlideLine, unknown>([
      [line0, makeResolvedSets(new Set<CmComNewlinerWordi>(), 'line-0')],
      [line1, makeResolvedSets(new Set<CmComNewlinerWordi>(), 'line-1')],
    ]);

    const { container } = render(
      createElement(CmEditorComTabComBroadcast, {
        ccom: makeBroadcastCom(['w5.06l0r1', 'w5.06l1r1'], [line0, line1], lineSets),
      }),
    );

    expect(takeMarkGroup(container, 'w5.06l0r1')).toBe('line-0');
    expect(takeMarkGroup(container, 'w5.06l1r1')).toBe('line-1');
    expect(takeTokenFlow(container)).toEqual([
      'Вторая',
      'строка',
      'w5.06l0r1',
      'Строка',
      'под',
      'номером',
      'три',
      'w5.06l1r1',
    ]);
  });

  it('renders chunk marks after their chunk words and line-start mark at the line group end', () => {
    const ord = makeRenderOrd(wid506);
    const line = makeTextLine(ord, linei1, repeati1, CmComLineText.line3);
    const currentSet = new Set<CmComNewlinerWordi>([negWordi(3), negWordi(4)]);
    const lineSets = new Map<CmBroadcastSlideLine, unknown>([[line, makeResolvedSets(currentSet, 'line-1')]]);

    const { container } = render(
      createElement(CmEditorComTabComBroadcast, {
        ccom: makeBroadcastCom(['w5.06l1r1', 'w5.06l1r1s1', 'w5.06l1r1s2'], [line], lineSets),
      }),
    );

    expect(takeTokenFlow(container)).toEqual([
      'Строка',
      'под',
      'номером',
      'w5.06l1r1s1',
      'три',
      'w5.06l1r1s2',
      'w5.06l1r1',
    ]);
  });
});
