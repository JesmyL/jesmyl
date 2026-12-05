import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export const makeCmEditorComTabRpSegmentsLines = (segments: CmComRpPreviewSegment[]): CmComRpPreviewSegment[][] => {
  const lines: CmComRpPreviewSegment[][] = [[]];

  for (const segment of segments) {
    segment.text.split('\n').forEach((text, i) => {
      if (i) lines.push([]);
      if (text) lines[lines.length - 1].push({ ...segment, text });
    });
  }

  if (lines.length > 1 && !lines.at(-1)?.length) lines.pop();

  return lines;
};
