import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { DiffKind, makeDiffSegments } from 'shared/utils/textDiff';
import { makeRpPrevChangedMask } from './makeRpPrevChangedMask';
import { pushRpEqualSegments } from './pushEqualSegments';

export const makeCmComRpPreviewSegments = (
  original: string,
  before: string,
  after: string,
): CmComRpPreviewSegment[] => {
  const mask = makeRpPrevChangedMask(original, before);
  const segments: CmComRpPreviewSegment[] = [];
  let beforeOffset = 0;

  for (const [kind, text] of makeDiffSegments(before, after)) {
    if (kind === DiffKind.removed) {
      segments.push({ kind: CmComRpPreviewSegmentKind.Removed, text, isPrev: false });
      beforeOffset += text.length;
      continue;
    }

    if (kind === DiffKind.added) {
      segments.push({ kind: CmComRpPreviewSegmentKind.Added, text, isPrev: false });
      continue;
    }

    pushRpEqualSegments(segments, text, beforeOffset, mask);
    beforeOffset += text.length;
  }

  return segments;
};
