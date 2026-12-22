import { renderHook } from '@testing-library/react';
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

const { useAudioTrackMarksMock } = vi.hoisted(() => ({ useAudioTrackMarksMock: vi.fn() }));

vi.mock('$cm/ext', () => ({
  cmIDB: {
    useAudioTrackMarks: useAudioTrackMarksMock,
    useAudioMarkPlaceholders: () => undefined,
  },
}));

vi.mock('$cm+editor/shared/state/com', async () => {
  const { atom } = await import('atomaric');
  return { cmComEditorAudioMarksEditPacksAtom: atom({}) };
});

import { CmComLinei, CmComNewlinerRepeati, CmComNewlinerWordi, CmComOrderWid, CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import {
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { useCmEditorTabComAudioMarksMissingSlideIds } from './useCmEditorTabComAudioMarksMissingSlideIds';

const src = 'a1b2c3d4e5f6';
const comw = 1700000000002 as CmComWid;

const sel = (ordw: number, linei: number, repeati: number, wordi: number) =>
  makeCmBroadcastMonolineSlideOrdLineId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    wordi as CmComNewlinerWordi,
  );

const strId = (ordw: number, linei: number, repeati: number, wordi: number) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    wordi as CmComNewlinerWordi,
  );

const makeSlide = (
  ordw: number,
  linei: number,
  repeati: number,
  wordi: number,
  texti?: number,
): CmBroadcastMonolineSlide => {
  const id = strId(ordw, linei, repeati, wordi);

  return {
    _id: strId(ordw, linei, repeati, 0),
    id,
    ids: new Set([id]) as Set<CmBroadcastMonolineSlideOrdStrId>,
    ord: { wid: ordw as CmComOrderWid, texti },
    lines: [id],
    text: id,
    linei: linei as CmComLinei,
    repeati: repeati as CmComNewlinerRepeati,
    wordi: wordi as CmComNewlinerWordi,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
  } as never;
};

describe('useCmEditorTabComAudioMarksMissingSlideIds', () => {
  beforeEach(() => {
    useAudioTrackMarksMock.mockReset();
  });

  it('returns the missing slide ids for partially marked groups', () => {
    const slides = [0, 1, 2, 3, 4].map(wordi => makeSlide(22, 10, 0, wordi, 0));
    const marks = {
      [src]: {
        '1000.0': sel(22, 10, 0, 0),
        '2000.0': sel(22, 10, 0, 1),
        '3000.0': sel(22, 10, 0, 2),
      },
    };

    useAudioTrackMarksMock.mockReturnValue({ comw, marks, m: 0 });

    const { result } = renderHook(() => useCmEditorTabComAudioMarksMissingSlideIds(comw, slides));

    expect(result.current).toEqual({
      missingSlideIds: new Set([strId(22, 10, 0, 3), strId(22, 10, 0, 4)]),
      completeSlideIds: new Set([strId(22, 10, 0, 0), strId(22, 10, 0, 1), strId(22, 10, 0, 2)]),
    });
  });

  it('returns an empty set when the marks pack is nil', () => {
    const slides = [makeSlide(22, 10, 0, 0, 0)];

    useAudioTrackMarksMock.mockReturnValue(undefined);

    const { result } = renderHook(() => useCmEditorTabComAudioMarksMissingSlideIds(comw, slides));

    expect(result.current).toEqual({ missingSlideIds: new Set(), completeSlideIds: new Set() });
  });
});
