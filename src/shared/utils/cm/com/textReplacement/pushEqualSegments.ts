import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const pushRpEqualSegments = (
  segments: CmComRpPreviewSegment[],
  text: string,
  offset: number,
  mask: boolean[],
) => {
  let from = 0;
  let isPrev = mask[offset] ?? false;

  for (let i = 1; i <= text.length; i++) {
    const next = mask[offset + i] ?? false;
    if (i < text.length && next === isPrev) continue;

    segments.push({ kind: CmComRpPreviewSegmentKind.Equal, text: text.slice(from, i), isPrev });
    from = i;
    isPrev = next;
  }
};
