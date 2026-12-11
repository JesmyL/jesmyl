import { describe, expect, it } from 'vitest';
import { CmComLinei, CmComNewlinerRepeati, CmComOrderWid } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmEditorTabComAudioMarksOtherNameSpaceiIndex } from './takeCmEditorTabComAudioMarksOtherNameSpaceiIndex.utils';

const strId = (ordw: number, linei: number, repeati = 0) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(
    ordw as CmComOrderWid,
    linei as CmComLinei,
    repeati as CmComNewlinerRepeati,
    null,
  );

const slide = (id: ReturnType<typeof strId>) => ({ id, ids: new Set([id]) }) as CmBroadcastMonolineSlide;

describe('takeCmEditorTabComAudioMarksOtherNameSpaceiIndex', () => {
  it('uses the stored home namespace without a real-slide lookup', () => {
    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex([[], []], 1, strId(22, 1, 2), 0)).toBe(0);
    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex([[], []], 0, strId(22, 1, 2), 1)).toBe(1);
  });

  it('falls back to the real-slide lookup when the namespace is nil', () => {
    const slidesByNl = [[slide(strId(22, 1, 2))], []];

    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex(slidesByNl, 1, strId(22, 1, 2), null)).toBe(0);
    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex([[], []], 1, strId(22, 1, 2), null)).toBe(-1);
  });
});
