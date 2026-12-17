import { CmComOrderWid } from 'shared/api';
import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { makeCmEditorComTabRpPreviewLineChunks } from './lineChunks';
import { makeCmEditorComTabRpLineChords } from './makeLineChords';
import { makeCmEditorComTabRpToggledOrderWids } from './rules';
import { makeCmEditorComTabRpSegmentsLines } from './splitSegmentsByLine';

describe('rp preview helpers', () => {
  it('splits segments into lines', () => {
    const segments: CmComRpPreviewSegment[] = [
      { kind: CmComRpPreviewSegmentKind.Equal, text: 'a\nb', isPrev: false },
      { kind: CmComRpPreviewSegmentKind.Added, text: 'c', isPrev: false },
    ];

    expect(makeCmEditorComTabRpSegmentsLines(segments).map(line => line.map(it => it.text).join(''))).toEqual([
      'a',
      'bc',
    ]);
  });

  it('inserts chord anchors at final text offsets', () => {
    const chunks = makeCmEditorComTabRpPreviewLineChunks(
      [{ kind: CmComRpPreviewSegmentKind.Equal, text: 'ab cd', isPrev: false }],
      makeCmEditorComTabRpLineChords([0, 3], ['A', 'B'], [0, 1], 5),
    );

    expect(chunks.map(({ text, chord }) => `${chord ?? ''}${text}`)).toEqual(['A', 'ab ', 'B', 'cd']);
  });

  it('does not shift chord offsets around removed text', () => {
    const chunks = makeCmEditorComTabRpPreviewLineChunks(
      [
        { kind: CmComRpPreviewSegmentKind.Removed, text: 'xx', isPrev: false },
        { kind: CmComRpPreviewSegmentKind.Equal, text: 'ab', isPrev: false },
      ],
      makeCmEditorComTabRpLineChords([0], ['A'], [0], 2),
    );

    expect(chunks.map(({ text, chord }) => `${chord ?? ''}${text}`)).toEqual(['xx', 'A', 'ab']);
  });

  it('toggles block wids as an inclusion map', () => {
    const first = makeCmEditorComTabRpToggledOrderWids(new Map(), 2 as CmComOrderWid);

    expect([...first]).toEqual([[2, 0]]);
    expect(makeCmEditorComTabRpToggledOrderWids(first, 2 as CmComOrderWid).size).toBe(0);
  });
});
