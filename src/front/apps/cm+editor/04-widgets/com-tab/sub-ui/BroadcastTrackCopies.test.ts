import { describe, expect, it, vi } from 'vitest';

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

vi.mock('$cm+editor/shared/lib/cm-editor.tsjrpc.methods', () => ({
  cmEditComClientTsjrpcMethods: {
    changeChordBlock: () => {},
    changeTextBlock: () => {},
    removeNL_v1: () => {},
    switchNLBr_v1: () => {},
    switchNLWord_v1: () => {},
  },
}));

import { CmAudioTail, CmComTextReplacementScope, IExportableCom, Langi } from 'shared/api';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastTrackCopyFragment } from './BroadcastTrackCopies.model';
import { makeCmEditorComTabBroadcastLineTrackCopies } from './BroadcastTrackCopies.utils';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.Enter]: 'Вступление',
    [CmComBlockKindKey.One]: 'Куплет',
    [CmComBlockKindKey.OneWithShift]: 'Куплет',
    [CmComBlockKindKey.Final]: 'Финал',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const comw = 1517836994000;
const tail12d = '12d' as CmAudioTail;

const top: IExportableCom = {
  w: comw as never,
  n: 'В багрянице стоишь Ты',
  l: Langi.Ru,
  m: 1796384215169 as never,
  al: [tail12d],
  rp: [['/(били) ею/', '$1тростью', 'o=4&t=12d']],
  t: [
    'в багрянице стоишь Ты,\nв терновом венце,\nтуго спереди связаны руки;\nсколько скорби глубокой\nна бледном лице,\nсколько жалости к людям и муки.',
    'но не телом скорбишь Ты,\nСпаситель людей,\nхоть позорная пытка ужасна;\nв страшный час для Тебя\nнесравненно больней\nзнать, что жертва для многих напрасна.',
    'взор любовью горел,\nозаряя врагов,\nсердце нежно обнять всех стремилось;\nно не многим понятна\nХристова любовь,\nи толпа над Ним злобно глумилась.',
    '"дайте скипетр Ему,\nна колени скорей!\nздравствуй, Царь иудейский!"- кричали\nи в затёкшие руки\nЦаря всех царей\nтростниковую палку давали.',
    'били ею Его\nпо колючкам венка,\nи по впалым ланитам хлестали.\nи плевали в лицо,\nКровь стекала с чела.\nа они всё сильней насмехались.',
    'так страдал и томился\nСпаситель людей;\nмир порочный над Богом глумился.\nза тебя, о мой друг,\nтвой Спаситель страдал,\nза тебя Он так тяжко томился.',
  ],
  nl: [
    {
      0: '3 3 -13 3 -1 35',
      1: '4  -13 -14  -1246',
      2: '3  -135 -14  -136',
      3: '  3 -1  2',
      4: '   -1  5',
      5: '  3 -1  4',
      7: '4 4',
    },
    {
      0: '3 -13 -13 -13 -13 -13',
      1: '4 -1 -13 -14 -12 -14',
      2: '  -13 -14 -1 -15',
      3: '  -13 -1  -12',
      4: '  -14 -1  -15',
      5: '3  -13 -13 -13 -14',
      7: '4',
    },
  ] as never,
  o: [
    { c: 0, k: 15, w: 6 },
    { c: 0, k: 39, p: [[3], [2], [3, 11], [3], [2], [3, 13]], t: 0, w: 0 },
    { c: 0, k: -39, p: [[4], [1], [3, 13], [4], [2], [4, 13]], t: 1, w: 1 },
    { c: 0, k: 39, p: [[3], [2], [4, 12], [4], [1], [3, 13]], t: 2, w: 2 },
    { c: 0, k: -39, p: [[3], [3], [3, 11], [4], [1], [2, 10]], t: 3, w: 3 },
    { c: 0, k: 39, p: [[3], [3], [4, 12], [3], [3], [3, 12]], t: 4, w: 4 },
    { c: 0, k: -39, p: [[3], [1], [3, 12], [3], [3], [3, 13]], t: 5, w: 5 },
  ] as never,
  c: ['Dm\nA\nA7 Dm\nGm\nDm\nA Dm'],
  am: {
    '12d': {
      0: [6],
      '8.9': [0],
      '13.6': [0, 1],
      '17.4': [0, 2],
      '25.6': [0, 3],
      '30.4': [0, 4],
      '34.1': [0, 5],
      '42.4': [0, 3],
      '47.2': [0, 4],
      '50.8': [0, 5],
      '59.3': [1],
      '63.9': [1, 1],
      '67.4': [1, 2],
      '75.5': [1, 3],
      '79.8': [1, 4],
      '83.8': [1, 5],
      '91.8': [1, 3],
      '96.1': [1, 4],
      '100.1': [1, 5],
      '108.4': [2],
      '116.8': [2, 2],
      '125.1': [2, 3],
      '129.8': [2, 4],
      '133.5': [2, 5],
      '141.5': [2, 3],
      '146.1': [2, 4],
      '149.7': [2, 5],
      '157.8': [4],
      '166.2': [4, 2],
      '174.1': [4, 3],
      '182.2': [4, 5],
      '190.1': [4, 3],
      '198.3': [4, 5],
      '204.9': '',
    },
  } as never,
};

const com = new EditableCom(top, null, null, Bool.False);

describe('makeCmEditorComTabBroadcastLineTrackCopies', () => {
  it('applies track rp rule to raw text before readable formatting', () => {
    const byLine = makeCmEditorComTabBroadcastLineTrackCopies(com, 1, [tail12d]);
    const fragments: CmEditorComTabBroadcastTrackCopyFragment[] = Object.entries(byLine)
      .filter(([key]) => key === 'o4l1')
      .flatMap(([, chunks]) => chunks ?? [])
      .flat();

    expect(fragments.some(({ tail }) => tail === tail12d)).toBe(true);
    expect(fragments.some(({ rpText }) => rpText.includes('Билитростью'))).toBe(true);

    const mainSlides = com.makeExpandSlides(
      [1, 0],
      false,
      undefined,
      com.makeExpandLines(undefined, { scope: CmComTextReplacementScope.SimpleText, tail: null }),
    );

    expect(mainSlides.some(({ text }) => text.includes('Били ею Его'))).toBe(true);
  });

  it('keeps differences-only when main and track chunk texts are equal', () => {
    const byLine = makeCmEditorComTabBroadcastLineTrackCopies(com, 0, ['other' as CmAudioTail]);
    const fragments = Object.values(byLine)
      .flatMap(chunks => chunks ?? [])
      .flat();

    expect(fragments).toEqual([]);
  });

  it('exposes raw track chunk text alongside the rp text', () => {
    const byLine = makeCmEditorComTabBroadcastLineTrackCopies(com, 1, [tail12d]);
    const fragment = Object.values(byLine)
      .flatMap(chunks => chunks ?? [])
      .flat()
      .find(({ rpText }) => rpText.includes('Билитростью'));

    expect(fragment?.rpText).toContain('Билитростью');
    expect(fragment?.rawText).toContain('Били ею');
  });

  it('builds word diff segments of the track chunk against the main chunk', () => {
    const byLine = makeCmEditorComTabBroadcastLineTrackCopies(com, 1, [tail12d]);
    const fragment = Object.values(byLine)
      .flatMap(chunks => chunks ?? [])
      .flat()
      .find(({ rpText }) => rpText.includes('Билитростью'));
    const added = fragment?.segments.filter(({ kind }) => kind === CmComRpPreviewSegmentKind.Added) ?? [];
    const removed = fragment?.segments.filter(({ kind }) => kind === CmComRpPreviewSegmentKind.Removed) ?? [];

    expect(added.some(({ text }) => text.includes('тростью'))).toBe(true);
    expect(removed.some(({ text }) => text.includes('ею'))).toBe(true);
  });

  it('concatenates non-removed segments into the whole track chunk text', () => {
    const byLine = makeCmEditorComTabBroadcastLineTrackCopies(com, 1, [tail12d]);
    const fragments = Object.values(byLine)
      .flatMap(chunks => chunks ?? [])
      .flat();

    expect(fragments.length).toBeGreaterThan(0);

    fragments.forEach(({ rpText, segments }) => {
      const rendered = segments
        .filter(({ kind }) => kind !== CmComRpPreviewSegmentKind.Removed)
        .map(({ text }) => text)
        .join('');

      expect(rendered).toBe(rpText);
    });
  });
});
