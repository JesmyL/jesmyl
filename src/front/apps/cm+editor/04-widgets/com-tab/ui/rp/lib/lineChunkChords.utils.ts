import { CmComRpPreviewSegment } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { ICmEditorComTabRpPreviewLineChunk } from './lineChunks.model';

export const makeCmEditorComTabRpPreviewChordChunks = (
  chunks: ICmEditorComTabRpPreviewLineChunk[],
  segment: CmComRpPreviewSegment,
  chords: { offset: number; label: string }[],
  chordi: number,
  finalOffset: number,
  baseOffset?: number,
): { chordi: number; finalOffset: number } => {
  let rest = segment.text;
  let consumed = 0;

  while (chordi < chords.length && chords[chordi].offset - finalOffset <= rest.length) {
    const relative = chords[chordi].offset - finalOffset;

    if (relative > 0) {
      chunks.push({
        ...segment,
        text: rest.slice(0, relative),
        chord: undefined,
        baseOffset: baseOffset == null ? undefined : baseOffset + consumed,
      });
      rest = rest.slice(relative);
      consumed += relative;
      finalOffset += relative;
    }

    chunks.push({ ...segment, text: '', chord: chords[chordi].label });
    chordi++;
  }

  if (rest) {
    chunks.push({
      ...segment,
      text: rest,
      chord: undefined,
      baseOffset: baseOffset == null ? undefined : baseOffset + consumed,
    });
    finalOffset += rest.length;
  }

  return { chordi, finalOffset };
};
