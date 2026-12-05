import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { takeCmEditorComTabRpFinalText, takeCmEditorComTabRpOriginalText } from './finalText';

const segment = (kind: CmComRpPreviewSegmentKind, text: string): CmComRpPreviewSegment => ({
  kind,
  text,
  isPrev: false,
});

describe('rp final text', () => {
  it('joins equal and added segments', () => {
    const segments = [
      segment(CmComRpPreviewSegmentKind.Equal, 'кот '),
      segment(CmComRpPreviewSegmentKind.Added, 'пёс'),
    ];

    expect(takeCmEditorComTabRpFinalText(segments)).toBe('кот пёс');
  });

  it('excludes removed segments', () => {
    const segments = [
      segment(CmComRpPreviewSegmentKind.Equal, 'кот'),
      segment(CmComRpPreviewSegmentKind.Removed, ' старый'),
      segment(CmComRpPreviewSegmentKind.Added, ' новый'),
    ];

    expect(takeCmEditorComTabRpFinalText(segments)).toBe('кот новый');
  });

  it('keeps segment order', () => {
    const segments = [
      segment(CmComRpPreviewSegmentKind.Added, 'a'),
      segment(CmComRpPreviewSegmentKind.Equal, 'b'),
      segment(CmComRpPreviewSegmentKind.Added, 'c'),
    ];

    expect(takeCmEditorComTabRpFinalText(segments)).toBe('abc');
  });
});

describe('rp original text', () => {
  it('joins equal and removed segments', () => {
    const segments = [
      segment(CmComRpPreviewSegmentKind.Equal, 'кот '),
      segment(CmComRpPreviewSegmentKind.Removed, 'пёс'),
    ];

    expect(takeCmEditorComTabRpOriginalText(segments)).toBe('кот пёс');
  });

  it('excludes added segments', () => {
    const segments = [
      segment(CmComRpPreviewSegmentKind.Equal, 'кот'),
      segment(CmComRpPreviewSegmentKind.Removed, ' старый'),
      segment(CmComRpPreviewSegmentKind.Added, ' новый'),
    ];

    expect(takeCmEditorComTabRpOriginalText(segments)).toBe('кот старый');
  });

  it('keeps segment order', () => {
    const segments = [
      segment(CmComRpPreviewSegmentKind.Removed, 'a'),
      segment(CmComRpPreviewSegmentKind.Equal, 'b'),
      segment(CmComRpPreviewSegmentKind.Removed, 'c'),
    ];

    expect(takeCmEditorComTabRpOriginalText(segments)).toBe('abc');
  });
});
