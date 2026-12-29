import { renderHook } from '@testing-library/react';
import { AtomaricLocalStorage, atom, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

const { useAudioTrackMarksMock } = vi.hoisted(() => ({ useAudioTrackMarksMock: vi.fn() }));

vi.mock('../state', () => ({ cmIDB: { useAudioTrackMarks: useAudioTrackMarksMock } }));

vi.mock('$cm/entities/broadcast', () => ({ cmBroadcastCurrentNameSpaceiAtom: atom(0, 'broadcast:nameSpacei') }));

import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/entities/broadcast';
import {
  CmComLineiZero,
  CmComMod,
  CmComOrderWid,
  CmComNewlinerStrConfig,
  CmComTextReplacementScope,
  CmComWid,
  Langi,
  parseCmAudioTail,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { DynLocaleKey } from 'shared/model/+locale/_DynLocaleKey';
import { LocaleDynamic } from 'shared/model/+locale/dynamic';
import { TextCase } from 'shared/model/common';
import { makeCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { CmComOrders } from 'shared/const/cm/Com/parents/20-Orders';
import { useCmComAudioMarkSlides } from './useCmComAudioMarkSlides';

const localeStub = {
  [DynLocaleKey.CmComKind]: {
    [CmComBlockKindKey.One]: 'Куплет',
    [CmComBlockKindKey.Final]: 'Финал',
  },
} as LocaleDynamic<Langi>;

CmComOrders.getLangLocales = () => localeStub;

const comw = 1700000000002 as CmComWid;
const verseOrdw = 22 as CmComOrderWid;
const finalOrdw = 33 as CmComOrderWid;

const src = parseCmAudioTail('a1b2c3d4e5f6');
if (!src) throw 'Не удалось распарсить хвост тестового аудио';

const verseSelector = makeCmBroadcastMonolineSlideOrdLineId(verseOrdw, CmComLineiZero, null, null);

const com = new CmCom(
  {
    w: comw,
    m: CmComMod.def,
    n: 'Тестовая композиция',
    l: Langi.Ru,
    t: ['Раз два три четыре'],
    c: [],
    o: [
      { w: verseOrdw, k: CmComBlockKindKey.One, t: 0 },
      { w: finalOrdw, k: CmComBlockKindKey.Final },
    ],
    nl: [{ [verseOrdw]: '2' as CmComNewlinerStrConfig.whole }],
    al: [src],
    rp: [['/^Раз/g', 'Один', `o=${verseOrdw}&t=${src}`]],
  },
  null,
  null,
  Bool.False,
);

const markPack = {
  [src]: {
    '2000.0': verseSelector,
  },
};

describe('useCmComAudioMarkSlides rp', () => {
  beforeEach(() => {
    cmBroadcastCurrentNameSpaceiAtom.set(0);
    useAudioTrackMarksMock.mockReset().mockReturnValue({ comw, marks: markPack, m: 0 });
  });

  it('applies track rp rules of the playing tail to carousel slides', () => {
    const { audioSlides } = renderHook(() =>
      useCmComAudioMarkSlides(
        com,
        src,
        TextCase.AsIs,
        [1, 0],
        CmComTextReplacementScope.TrackSlides,
        parseCmAudioTail(src),
      ),
    ).result.current;

    expect(audioSlides.map(({ text }) => text)).toEqual(['Один\nдва три четыре']);
  });
});
