import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { makeCmEditorComTabRpPreviewChordChunks } from './lineChunkChords.utils';
import { ICmEditorComTabRpPreviewLineChunk } from './lineChunks.model';

export const makeCmEditorComTabRpPreviewLineChunks = (
  segments: CmComRpPreviewSegment[],
  chords: { offset: number; label: string }[],
  isOriginal = false,
  segmentBaseOffsets?: Map<CmComRpPreviewSegment, number>,
): ICmEditorComTabRpPreviewLineChunk[] => {
  const chunks: ICmEditorComTabRpPreviewLineChunk[] = [];
  let finalOffset = 0;
  let chordi = 0;

  for (const segment of segments) {
    const baseOffset = segmentBaseOffsets?.get(segment);

    if (segment.kind === CmComRpPreviewSegmentKind.Removed && !isOriginal) {
      chunks.push({ ...segment, chord: undefined, baseOffset });
      continue;
    }

    ({ chordi, finalOffset } = makeCmEditorComTabRpPreviewChordChunks(
      chunks,
      segment,
      chords,
      chordi,
      finalOffset,
      baseOffset,
    ));
  }

  return chunks;
};

export const makeCmEditorComTabRpPreviewSegmentBaseOffsets = (segments: CmComRpPreviewSegment[]) => {
  const segmentBaseOffsets = new Map<CmComRpPreviewSegment, number>();
  let localBaseOffset = 0;
  for (const segment of segments) {
    if (segment.kind !== CmComRpPreviewSegmentKind.Added) {
      segmentBaseOffsets.set(segment, localBaseOffset);
      localBaseOffset += segment.text.length;
    }
  }
  return segmentBaseOffsets;
};
