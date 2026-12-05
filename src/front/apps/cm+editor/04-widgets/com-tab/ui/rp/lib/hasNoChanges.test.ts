import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { checkCmEditorComTabRpBlockHasNoChanges } from './hasNoChanges';

const equal = (text: string, isPrev = false): CmComRpPreviewSegment => ({
  kind: CmComRpPreviewSegmentKind.Equal,
  text,
  isPrev,
});

describe('rp block has no changes check', () => {
  it('treats a bound block with only equal segments as unchanged', () => {
    expect(checkCmEditorComTabRpBlockHasNoChanges([equal('a'), equal('b')], true)).toBe(true);
  });

  it('ignores equal prev-chain fragments', () => {
    expect(checkCmEditorComTabRpBlockHasNoChanges([equal('a', true), equal('b')], true)).toBe(true);
  });

  it('detects current rule removed or added segments', () => {
    const segments: CmComRpPreviewSegment[] = [
      { kind: CmComRpPreviewSegmentKind.Removed, text: 'a', isPrev: false },
      { kind: CmComRpPreviewSegmentKind.Added, text: 'b', isPrev: false },
    ];

    expect(checkCmEditorComTabRpBlockHasNoChanges(segments, true)).toBe(false);
  });

  it('treats an unbound block as changed', () => {
    expect(checkCmEditorComTabRpBlockHasNoChanges([equal('a')], undefined)).toBe(false);
    expect(checkCmEditorComTabRpBlockHasNoChanges([equal('a')], false)).toBe(false);
  });
});
