import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmEditorComTabRpPreviewState } from './previewState.enum';

export const makeCmEditorComTabRpNextPreviewState = (state: CmEditorComTabRpPreviewState) =>
  state === CmEditorComTabRpPreviewState.Diff
    ? CmEditorComTabRpPreviewState.Text
    : state === CmEditorComTabRpPreviewState.Text
      ? CmEditorComTabRpPreviewState.Original
      : CmEditorComTabRpPreviewState.Diff;

export const takeCmEditorComTabRpPreviewSegments = (
  segments: CmComRpPreviewSegment[],
  state: CmEditorComTabRpPreviewState,
) =>
  state === CmEditorComTabRpPreviewState.Text
    ? segments.filter(({ kind }) => kind !== CmComRpPreviewSegmentKind.Removed)
    : state === CmEditorComTabRpPreviewState.Original
      ? segments.filter(({ kind }) => kind !== CmComRpPreviewSegmentKind.Added)
      : segments;

export const takeCmEditorComTabRpPreviewTextSegments = (
  segments: CmComRpPreviewSegment[],
  state: CmEditorComTabRpPreviewState,
) =>
  segments.filter(
    ({ kind }) =>
      kind === CmComRpPreviewSegmentKind.Equal ||
      kind ===
        (state === CmEditorComTabRpPreviewState.Original
          ? CmComRpPreviewSegmentKind.Removed
          : CmComRpPreviewSegmentKind.Added),
  );
