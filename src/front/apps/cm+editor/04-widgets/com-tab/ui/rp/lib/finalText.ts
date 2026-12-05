import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const takeCmEditorComTabRpFinalText = (segments: CmComRpPreviewSegment[]) =>
  segments
    .filter(({ kind }) => kind !== CmComRpPreviewSegmentKind.Removed)
    .map(({ text }) => text)
    .join('');

export const takeCmEditorComTabRpOriginalText = (segments: CmComRpPreviewSegment[]) =>
  segments
    .filter(({ kind }) => kind !== CmComRpPreviewSegmentKind.Added)
    .map(({ text }) => text)
    .join('');
