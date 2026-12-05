import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';

export type ICmEditorComTabRpPreviewLineChunk = {
  kind: CmComRpPreviewSegmentKind;
  text: string;
  isPrev: boolean;
  chord?: string;
};

export const makeCmEditorComTabRpPreviewLineChunks = (
  segments: CmComRpPreviewSegment[],
  chords: { offset: number; label: string }[],
  isOriginal = false,
): ICmEditorComTabRpPreviewLineChunk[] => {
  const chunks: ICmEditorComTabRpPreviewLineChunk[] = [];
  let finalOffset = 0;
  let chordi = 0;

  for (const segment of segments) {
    if (segment.kind === CmComRpPreviewSegmentKind.Removed && !isOriginal) {
      chunks.push({ ...segment, chord: undefined });
      continue;
    }

    let rest = segment.text;
    while (chordi < chords.length && chords[chordi].offset - finalOffset <= rest.length) {
      const relative = chords[chordi].offset - finalOffset;

      if (relative > 0) {
        chunks.push({ ...segment, text: rest.slice(0, relative), chord: undefined });
        rest = rest.slice(relative);
        finalOffset += relative;
      }

      chunks.push({ ...segment, text: '', chord: chords[chordi].label });
      chordi++;
    }

    if (rest) {
      chunks.push({ ...segment, text: rest, chord: undefined });
      finalOffset += rest.length;
    }
  }

  return chunks;
};
