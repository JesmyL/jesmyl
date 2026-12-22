import { describe, expect, it } from 'vitest';
import {
  CmComAudioMarkEditPack,
  CmComAudioMarkPack,
  CmComLinei,
  CmComNewlinerRepeati,
  CmComNewlinerWordi,
  CmComOrderWid,
  CmComOrderWidNever,
  CmComWid,
} from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import {
  convertCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineStrId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import { objectKeys } from 'shared/utils/object.utils';
import { takeCmEditorTabComAudioMarksMarkedCounts } from './takeCmEditorTabComAudioMarksMarkedCounts.utils';
import { takeCmEditorTabComAudioMarksMissingSlideIds } from './takeCmEditorTabComAudioMarksMissingSlideIds.utils';

const src = 'a1b2c3d4e5f6';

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

const markedId = (ordw: number, linei: number, repeati: number, wordi: number) =>
  convertCmBroadcastMonolineSlideOrdLineId(sel(ordw, linei, repeati, wordi));

const wrapMarks = (marks: Record<string | number, unknown>) =>
  Object.fromEntries(Object.entries(marks).map(([time, value]) => [takeCmComAudioMarkPackTimeKey(time), value]));

const marksPack = (marks: Record<string | number, unknown>, source = src): CmComAudioMarkPack =>
  ({ [source]: wrapMarks(marks) }) as never;

const pendingPack = (marks: Record<string | number, unknown>, source = src): CmComAudioMarkEditPack[CmComWid] =>
  ({ [source]: wrapMarks(marks) }) as never;

const makeSlide = (
  ordw: number,
  linei: number,
  repeati: number,
  wordi: number,
  texti?: number,
  extraIds: CmBroadcastMonolineSlideOrdStrId[] = [],
  leadOrdw?: number,
): CmBroadcastMonolineSlide => {
  const id = strId(ordw, linei, repeati, wordi);

  return {
    _id: strId(ordw, linei, repeati, 0),
    id,
    ids: new Set([id, ...extraIds]),
    ord: {
      wid: ordw as CmComOrderWid,
      texti,
      me: leadOrdw == null ? undefined : { leadOrd: { wid: leadOrdw as CmComOrderWid } },
    },
    lines: [id],
    text: id,
    linei: linei as CmComLinei,
    repeati: repeati as CmComNewlinerRepeati,
    wordi: wordi as CmComNewlinerWordi,
    fromLinei: linei as CmComLinei,
    toLinei: linei as CmComLinei,
  } as never;
};

describe('takeCmEditorTabComAudioMarksMarkedCounts', () => {
  it('activates a src with at least three tuple marks and not with two', () => {
    const three = marksPack({
      1000: sel(22, 10, 0, 0),
      2000: sel(22, 10, 0, 1),
      3000: sel(22, 10, 0, 2),
    });
    const two = marksPack({ 1000: sel(22, 10, 0, 0), 2000: sel(22, 10, 0, 1) });

    expect(takeCmEditorTabComAudioMarksMarkedCounts(three, null).isActive).toBe(true);
    expect(takeCmEditorTabComAudioMarksMarkedCounts(two, null).isActive).toBe(false);
  });

  it('ignores string labels, empty strings and null values', () => {
    const pack = marksPack({
      0: '',
      1000: 'label',
      2000: null,
      3000: sel(22, 10, 0, 0),
      4000: sel(22, 10, 0, 1),
    });
    const { isActive, countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(pack, null);

    expect(isActive).toBe(false);
    expect(countByStrId).toEqual({ [markedId(22, 10, 0, 0)]: 1, [markedId(22, 10, 0, 1)]: 1 });
  });

  it('counts each converted selector string', () => {
    const selector = sel(22, 10, 0, 1);
    const { countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(marksPack({ 5000: selector }), null);

    expect(countByStrId[convertCmBroadcastMonolineSlideOrdLineId(selector)]).toBe(1);
  });

  it('reads fractional decimal time keys', () => {
    const pack = marksPack({
      '12.34': sel(22, 10, 0, 0),
      '13.5': sel(22, 10, 0, 1),
      '14.75': sel(22, 10, 0, 2),
    });
    const { isActive, countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(pack, null);

    expect(isActive).toBe(true);
    expect(countByStrId).toEqual({
      [markedId(22, 10, 0, 0)]: 1,
      [markedId(22, 10, 0, 1)]: 1,
      [markedId(22, 10, 0, 2)]: 1,
    });
  });

  it('counts pending-only tuple marks', () => {
    const pending = pendingPack({
      1000: sel(22, 10, 0, 0),
      2000: sel(22, 10, 0, 1),
      3000: sel(22, 10, 0, 2),
    });
    const { isActive, countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(null, pending);

    expect(isActive).toBe(true);
    expect(objectKeys(countByStrId).length).toBe(3);
  });

  it('prefers a confirmed mark over a pending one at the same time', () => {
    const pack = marksPack({
      1000: sel(22, 10, 0, 1),
      2000: sel(22, 10, 0, 2),
      3000: sel(22, 10, 0, 3),
    });
    const pending = pendingPack({ 1000: sel(30, 5, 0, 1) });
    const { countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(pack, pending);

    expect(countByStrId[markedId(22, 10, 0, 1)]).toBe(1);
    expect(countByStrId[markedId(30, 5, 0, 1)]).toBeUndefined();
  });

  it('does not count a pending null removal as a mark', () => {
    const pending = pendingPack({ 1000: sel(22, 10, 0, 0), 2000: sel(22, 10, 0, 1), 3000: null });
    const { isActive, countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(null, pending);

    expect(isActive).toBe(false);
    expect(objectKeys(countByStrId).length).toBe(2);
  });

  it('counts a pending src that is absent from the confirmed pack', () => {
    const pack = marksPack({ 1000: sel(11, 1, 0, 0), 2000: sel(11, 1, 0, 1) }, 'aaaaaa');
    const pending = pendingPack(
      { 1000: sel(22, 10, 0, 0), 2000: sel(22, 10, 0, 1), 3000: sel(22, 10, 0, 2) },
      'bbbbbb',
    );
    const { isActive, countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(pack, pending);

    expect(isActive).toBe(true);
    expect(objectKeys(countByStrId).length).toBe(5);
  });

  it('requires three tuple marks within one src, not across srcs', () => {
    const four = {
      aaaaaa: wrapMarks({ 1000: sel(11, 1, 0, 0), 2000: sel(11, 1, 0, 1) }),
      bbbbbb: wrapMarks({ 1000: sel(22, 10, 0, 0), 2000: sel(22, 10, 0, 1) }),
    } as never;
    const five = {
      aaaaaa: wrapMarks({ 1000: sel(11, 1, 0, 0), 2000: sel(11, 1, 0, 1) }),
      bbbbbb: wrapMarks({
        1000: sel(22, 10, 0, 0),
        2000: sel(22, 10, 0, 1),
        3000: sel(22, 10, 0, 2),
      }),
    } as never;

    expect(takeCmEditorTabComAudioMarksMarkedCounts(four, null).isActive).toBe(false);
    expect(takeCmEditorTabComAudioMarksMarkedCounts(five, null).isActive).toBe(true);
  });

  it('counts placeholder occurrences into the shared slide mark state count', () => {
    const pack = marksPack({ 1000: sel(22, 10, 0, 0), 2000: sel(22, 10, 0, 1) });
    const amps = [{ [src]: ['22l10w2', '22l10w2'] } as never, { [src]: { '22l10w2': 2 } } as never];

    amps.forEach(amp => {
      const { countByStrId } = takeCmEditorTabComAudioMarksMarkedCounts(pack, null, amp);

      expect(countByStrId).toEqual({
        [markedId(22, 10, 0, 0)]: 1,
        [markedId(22, 10, 0, 1)]: 1,
        [markedId(22, 10, 0, 2)]: 2,
      });
    });
  });

  it('counts an all-ones array exactly like a count-1 record', () => {
    const pack = marksPack({ 1000: sel(22, 10, 0, 0), 2000: sel(22, 10, 0, 1) });
    const ampArray = { [src]: ['22l10w2', '22l10w3'] } as never;
    const ampRecord = { [src]: { '22l10w2': 1, '22l10w3': 1 } } as never;

    expect(takeCmEditorTabComAudioMarksMarkedCounts(pack, null, ampArray).countByStrId).toEqual(
      takeCmEditorTabComAudioMarksMarkedCounts(pack, null, ampRecord).countByStrId,
    );
  });
});

describe('takeCmEditorTabComAudioMarksMissingSlideIds', () => {
  it('flags only the deficient slides of each text group', () => {
    const slides: CmBroadcastMonolineSlide[] = [];
    for (let repeati = 0; repeati < 3; repeati++)
      for (let linei = 0; linei < 5; linei++) slides.push(makeSlide(22, linei, repeati, 0, 0));

    const pack = marksPack({
      1000: sel(22, 0, 0, 0),
      2000: sel(22, 1, 0, 0),
      3000: sel(22, 2, 0, 0),
      4000: sel(22, 3, 0, 0),
      5000: sel(22, 4, 0, 0),
      6000: sel(22, 0, 1, 0),
      7000: sel(22, 0, 2, 0),
    });

    const expected = new Set<CmBroadcastMonolineSlideOrdStrId>();
    for (const repeati of [1, 2]) for (let linei = 1; linei < 5; linei++) expected.add(strId(22, linei, repeati, 0));

    expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, slides).missingSlideIds).toEqual(expected);
  });

  it('never flags chorded slides', () => {
    const grouped = [
      makeSlide(22, 0, 0, 0, 0, [strId(22, 0, 0, 1)]),
      makeSlide(22, 1, 0, 0, 0),
      makeSlide(22, 2, 0, 0, 0),
    ];
    const chorded = [makeSlide(8, 0, 0, 0), makeSlide(8, 1, 0, 0)];
    const pack = marksPack({ 1000: sel(22, 0, 0, 0), 2000: sel(22, 0, 0, 1), 3000: sel(22, 1, 0, 0) });

    expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, [...grouped, ...chorded]).missingSlideIds).toEqual(
      new Set([strId(22, 2, 0, 0)]),
    );
  });

  it('joins an anchor with its anchor-inherit into one family', () => {
    const anchor = makeSlide(7, 0, 0, 0, 1);
    const anchorInherit = makeSlide(7.1, 0, 0, 0, 2, [], 7);
    const other = [makeSlide(30, 0, 0, 0, 0), makeSlide(30, 1, 0, 0, 0)];
    const pack = marksPack({
      1000: sel(7.1, 0, 0, 0),
      2000: sel(30, 0, 0, 0),
      3000: sel(30, 1, 0, 0),
    });

    expect(
      takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, [anchor, anchorInherit, ...other]).missingSlideIds,
    ).toEqual(new Set([strId(7, 0, 0, 0)]));
  });

  it('keeps orders sharing the same text index in separate groups without false positives', () => {
    const markedOrdSlideA = makeSlide(22, 0, 0, 0, 0, [strId(22, 0, 0, 1)]);
    const markedOrdSlideB = makeSlide(33, 0, 0, 0, 0);
    const unmarkedOrdSlideC = makeSlide(44, 0, 0, 0, 0);
    const pack = marksPack({ 1000: sel(22, 0, 0, 0), 2000: sel(22, 0, 0, 1), 3000: sel(33, 0, 0, 0) });

    expect(
      takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, [markedOrdSlideA, markedOrdSlideB, unmarkedOrdSlideC])
        .missingSlideIds,
    ).toEqual(new Set());
  });

  it('returns no ids for a fully marked group', () => {
    const slides = [makeSlide(22, 0, 0, 0, 0), makeSlide(22, 1, 0, 0, 0), makeSlide(22, 2, 0, 0, 0)];
    const pack = marksPack({
      1000: sel(22, 0, 0, 0),
      2000: sel(22, 1, 0, 0),
      3000: sel(22, 2, 0, 0),
    });

    expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, slides).missingSlideIds.size).toBe(0);
  });

  it('returns no ids for a group without marks', () => {
    const marked = [makeSlide(30, 0, 0, 0, 0), makeSlide(30, 1, 0, 0, 0), makeSlide(30, 2, 0, 0, 0)];
    const unmarked = [makeSlide(40, 0, 0, 0, 1), makeSlide(40, 1, 0, 0, 1), makeSlide(40, 2, 0, 0, 1)];
    const pack = marksPack({
      1000: sel(30, 0, 0, 0),
      2000: sel(30, 1, 0, 0),
      3000: sel(30, 2, 0, 0),
    });

    expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, [...marked, ...unmarked]).missingSlideIds.size).toBe(
      0,
    );
  });

  it('skips slides with the never order wid', () => {
    const never = CmComOrderWidNever as number;
    const slides = [
      makeSlide(30, 0, 0, 0, 0),
      makeSlide(30, 1, 0, 0, 0),
      makeSlide(30, 2, 0, 0, 0),
      makeSlide(never, 0, 0, 0, 0),
      makeSlide(never, 1, 0, 0, 0),
    ];
    const pack = marksPack({
      1000: sel(30, 0, 0, 0),
      2000: sel(30, 1, 0, 0),
      3000: sel(30, 2, 0, 0),
      4000: sel(never, 0, 0, 0),
    });

    expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, slides).missingSlideIds).toEqual(new Set());
  });

  it('does not split a text group by order line', () => {
    const markedSlide = makeSlide(22, 0, 0, 0, 0);
    const unmarkedSlide = makeSlide(22, 1, 0, 0, 0);
    const pack = marksPack({
      1000: sel(22, 0, 0, 0),
      2000: sel(30, 5, 0, 0),
      3000: sel(30, 5, 0, 1),
    });

    expect(
      takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, [markedSlide, unmarkedSlide]).missingSlideIds,
    ).toEqual(new Set([strId(22, 1, 0, 0)]));
  });

  it('flags siblings below a placeholder-raised family maximum', () => {
    const slides = [makeSlide(22, 0, 0, 0, 0), makeSlide(22, 1, 0, 0, 0), makeSlide(22, 2, 0, 0, 0)];
    const pack = marksPack({
      1000: sel(22, 0, 0, 0),
      2000: sel(22, 1, 0, 0),
      3000: sel(30, 0, 0, 0),
    });
    const amps = [{ [src]: ['22l2', '22l2'] } as never, { [src]: { '22l2': 2 } } as never];

    amps.forEach(amp =>
      expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, slides, amp)).toEqual({
        missingSlideIds: new Set([strId(22, 0, 0, 0), strId(22, 1, 0, 0)]),
        completeSlideIds: new Set([strId(22, 2, 0, 0)]),
      }),
    );
  });

  it('raises a markless family maximum via placeholders and flags its siblings', () => {
    const slides = [makeSlide(24, 0, 0, 0, 0), makeSlide(25, 0, 0, 0, 0, [], 24), makeSlide(26, 0, 0, 0, 0, [], 24)];
    const pack = marksPack({
      1000: sel(30, 0, 0, 0),
      2000: sel(30, 0, 0, 1),
      3000: sel(30, 0, 0, 2),
    });
    const amps = [{ [src]: ['25', '25', '25'] } as never, { [src]: { '25': 3 } } as never];

    amps.forEach(amp =>
      expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, slides, amp)).toEqual({
        missingSlideIds: new Set([strId(24, 0, 0, 0), strId(26, 0, 0, 0)]),
        completeSlideIds: new Set([strId(25, 0, 0, 0)]),
      }),
    );
  });

  it('keeps a slide with five real marks complete while placeholders leave siblings deficient', () => {
    const slides = [makeSlide(24, 0, 0, 0, 0), makeSlide(25, 0, 0, 0, 0, [], 24), makeSlide(26, 0, 0, 0, 0, [], 24)];
    const pack = marksPack({
      1000: sel(24, 0, 0, 0),
      2000: sel(24, 0, 0, 0),
      3000: sel(24, 0, 0, 0),
      4000: sel(24, 0, 0, 0),
      5000: sel(24, 0, 0, 0),
    });
    const amp = { [src]: ['25', '25', '25'] } as never;

    expect(takeCmEditorTabComAudioMarksMissingSlideIds(pack, null, slides, amp)).toEqual({
      missingSlideIds: new Set([strId(25, 0, 0, 0), strId(26, 0, 0, 0)]),
      completeSlideIds: new Set([strId(24, 0, 0, 0)]),
    });
  });
});
