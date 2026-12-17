import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export type ICmEditorComTabRpPreviewSegmentLine = {
  segments: CmComRpPreviewSegment[];
  baseOffset: number;
};

export const makeCmEditorComTabRpPreviewSegmentLines = (
  segments: CmComRpPreviewSegment[],
): ICmEditorComTabRpPreviewSegmentLine[] => {
  const lines: ICmEditorComTabRpPreviewSegmentLine[] = [{ segments: [], baseOffset: 0 }];
  let currentBaseOffset = 0;

  for (const segment of segments) {
    const isBase = segment.kind !== CmComRpPreviewSegmentKind.Added;

    segment.text.split('\n').forEach((text, i) => {
      if (i) {
        if (isBase) currentBaseOffset++;
        lines.push({ segments: [], baseOffset: currentBaseOffset });
      }

      if (text) {
        lines[lines.length - 1].segments.push({ ...segment, text });
        if (isBase) currentBaseOffset += text.length;
      }
    });
  }

  if (lines.length > 1 && !lines.at(-1)?.segments.length) lines.pop();

  return lines;
};

export const makeCmEditorComTabRpSegmentsLines = (segments: CmComRpPreviewSegment[]) =>
  makeCmEditorComTabRpPreviewSegmentLines(segments).map(({ segments: lineSegments }) => lineSegments);
