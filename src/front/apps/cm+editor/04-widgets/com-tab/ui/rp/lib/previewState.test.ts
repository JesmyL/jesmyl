import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpPreviewState } from './previewState.enum';
import { takeCmEditorComTabRpPreviewSegments, makeCmEditorComTabRpNextPreviewState } from './previewState.utils';

const segments: CmComRpPreviewSegment[] = [
  { kind: CmComRpPreviewSegmentKind.Equal, text: 'a', isPrev: false },
  { kind: CmComRpPreviewSegmentKind.Removed, text: 'b', isPrev: false },
  { kind: CmComRpPreviewSegmentKind.Added, text: 'c', isPrev: false },
];

describe('rp preview state', () => {
  it('cycles diff → text → original → diff', () => {
    const text = makeCmEditorComTabRpNextPreviewState(CmEditorComTabRpPreviewState.Diff);
    const original = makeCmEditorComTabRpNextPreviewState(text);

    expect([text, original, makeCmEditorComTabRpNextPreviewState(original)]).toEqual([
      CmEditorComTabRpPreviewState.Text,
      CmEditorComTabRpPreviewState.Original,
      CmEditorComTabRpPreviewState.Diff,
    ]);
  });

  it('shows equal + removed segments in original state', () => {
    expect(
      takeCmEditorComTabRpPreviewSegments(segments, CmEditorComTabRpPreviewState.Original).map(({ kind }) => kind),
    ).toEqual([CmComRpPreviewSegmentKind.Equal, CmComRpPreviewSegmentKind.Removed]);
  });
});
