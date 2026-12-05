import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const checkCmEditorComTabRpBlockHasNoChanges = (segments: CmComRpPreviewSegment[], isBound?: boolean) =>
  isBound === true && !segments.some(({ kind }) => kind !== CmComRpPreviewSegmentKind.Equal);
