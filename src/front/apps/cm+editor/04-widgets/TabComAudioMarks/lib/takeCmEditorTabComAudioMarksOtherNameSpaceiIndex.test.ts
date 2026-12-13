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
  it('finds the split that owns the exact slide', () => {
    const slidesByNl = [[slide(strId(22, 1, 2))], []];

    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex(slidesByNl, 1, strId(22, 1, 2))).toBe(0);
    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex(slidesByNl, 0, strId(22, 1, 2))).toBe(-1);
  });

  it('returns -1 when the slide exists only in the active split', () => {
    const slidesByNl = [[], [slide(strId(22, 1, 2))]];

    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex(slidesByNl, 1, strId(22, 1, 2))).toBe(-1);
  });

  it('returns -1 when the id exists only inside a slide ids set', () => {
    const foreignId = strId(22, 1, 2);
    const slidesByNl = [[{ id: strId(22, 1, 3), ids: new Set([foreignId]) } as CmBroadcastMonolineSlide], []];

    expect(takeCmEditorTabComAudioMarksOtherNameSpaceiIndex(slidesByNl, 1, foreignId)).toBe(-1);
  });
});
