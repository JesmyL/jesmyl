import { describe, expect, it } from 'vitest';
import { CmComAudioMarkPackTime, CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmEditorTabComAudioMarksAnchorSlideId } from './takeCmEditorTabComAudioMarksAnchorSlideId.utils';

const slideA = 'o1' as CmBroadcastMonolineSlideOrdStrId;
const slideB = 'o2' as CmBroadcastMonolineSlideOrdStrId;
const time100 = 100 as CmComAudioMarkPackTime;
const time150 = 150 as CmComAudioMarkPackTime;
const time200 = 200 as CmComAudioMarkPackTime;

const baseInput = {
  markTimes: [time100, time150, time200],
  slideIdTimeSetDict: {
    [slideA]: new Set([time100]),
    [slideB]: new Set([time200]),
  },
  renderedSlideIds: new Set([slideA, slideB]),
};

describe('takeCmEditorTabComAudioMarksAnchorSlideId', () => {
  it('anchors a text-selector mark to the nearest preceding slide-bound mark slide', () => {
    expect(
      takeCmEditorTabComAudioMarksAnchorSlideId({
        ...baseInput,
        pinTime: time150,
        selector: 'Текстовая метка' as CmComAudioMarkSelector,
      }),
    ).toBe(slideA);
  });

  it('returns null for a tuple-selector mark with a dead 777 wordi', () => {
    expect(
      takeCmEditorTabComAudioMarksAnchorSlideId({
        ...baseInput,
        pinTime: time150,
        selector: [8, 3, 1, 777] as never,
      }),
    ).toBeNull();
  });

  it('returns null when a slide-bound mark is pinned on a rendered slide', () => {
    expect(
      takeCmEditorTabComAudioMarksAnchorSlideId({
        ...baseInput,
        pinTime: time100,
        selector: [8, 3, 1, 5] as never,
      }),
    ).toBeNull();
    expect(
      takeCmEditorTabComAudioMarksAnchorSlideId({
        ...baseInput,
        pinTime: time100,
        selector: 'Метка на слайде' as CmComAudioMarkSelector,
      }),
    ).toBeNull();
  });

  it('returns null when no preceding slide-bound mark exists', () => {
    expect(
      takeCmEditorTabComAudioMarksAnchorSlideId({
        ...baseInput,
        pinTime: 50 as CmComAudioMarkPackTime,
        selector: 'Ранняя текстовая метка' as CmComAudioMarkSelector,
      }),
    ).toBeNull();
  });

  it('returns null for a nil pinTime', () => {
    expect(
      takeCmEditorTabComAudioMarksAnchorSlideId({
        ...baseInput,
        pinTime: null,
        selector: 'Текстовая метка' as CmComAudioMarkSelector,
      }),
    ).toBeNull();
  });
});
