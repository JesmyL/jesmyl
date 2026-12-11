import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const takeCmEditorComTabBroadcastLineWordSegments = (
  line: string,
  segments: CmComRpPreviewSegment[],
): CmComRpPreviewSegment[][] => {
  const wordSegments: CmComRpPreviewSegment[][] = [];
  let wordStart = 0;

  for (const word of line.split(' ')) {
    const wordEnd = wordStart + word.length;
    wordSegments.push(takeSegmentsRange(segments, wordStart, wordEnd));
    wordStart = wordEnd + 1;
  }

  return wordSegments;
};

const takeSegmentsRange = (
  segments: CmComRpPreviewSegment[],
  rangeStart: number,
  rangeEnd: number,
): CmComRpPreviewSegment[] => {
  const result: CmComRpPreviewSegment[] = [];
  let afterStart = 0;

  for (const segment of segments) {
    if (segment.kind === CmComRpPreviewSegmentKind.Removed) {
      if (afterStart >= rangeStart && afterStart <= rangeEnd) result.push(segment);
      continue;
    }

    const segmentEnd = afterStart + segment.text.length;

    if (segmentEnd > rangeStart && afterStart < rangeEnd) {
      const from = Math.max(rangeStart, afterStart) - afterStart;
      const to = Math.min(rangeEnd, segmentEnd) - afterStart;

      result.push({ ...segment, text: segment.text.slice(from, to) });
    }

    afterStart = segmentEnd;
  }

  return result;
};
