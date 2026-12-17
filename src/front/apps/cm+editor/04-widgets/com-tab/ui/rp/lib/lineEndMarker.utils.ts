import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const takeCmEditorComTabRpLineEndMarker = (
  segments: CmComRpPreviewSegment[],
  baseOffset: number,
): number | nil => {
  const text = segments
    .filter(({ kind }) => kind !== CmComRpPreviewSegmentKind.Added)
    .map(({ text }) => text)
    .join('');

  for (let charIndex = text.length - 1; charIndex >= 0; charIndex--) {
    if (/\s/.test(text[charIndex])) continue;

    return baseOffset + charIndex;
  }

  return null;
};
