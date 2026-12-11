import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { makeCmComRpPreviewSegments } from 'shared/utils/cm/com/textReplacement/preview';
import { takeCmEditorComTabBroadcastLineWordSegments } from './BroadcastLineWordSegments.utils';

export const makeCmEditorComTabBroadcastDiffLineWordSegmentsByTotalLinei = (
  replacedLines: CmBroadcastSlideLine[],
  originalLines: CmBroadcastSlideLine[],
): Map<number, CmComRpPreviewSegment[][]> => {
  const originalLineByTotalLinei = new Map(originalLines.map(({ totalLinei, line }) => [totalLinei, line]));
  const result = new Map<number, CmComRpPreviewSegment[][]>();

  replacedLines.forEach(({ totalLinei, line }) => {
    const originalLine = originalLineByTotalLinei.get(totalLinei);
    if (originalLine == null || originalLine === line) return;

    result.set(
      totalLinei,
      takeCmEditorComTabBroadcastLineWordSegments(line, makeCmComRpPreviewSegments(originalLine, originalLine, line)),
    );
  });

  return result;
};
