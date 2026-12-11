import { makeCmEditorComTabRpPreviewLineChunks } from '../lib/lineChunks';
import { makeCmEditorComTabRpLineChords } from '../lib/makeLineChords';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import {
  takeCmEditorComTabRpPreviewSegments,
  takeCmEditorComTabRpPreviewTextSegments,
} from '../lib/previewState.utils';
import { ICmEditorComTabRpPreviewLineProps } from './RpPreviewBlock.model';
import { CmEditorComTabRpPreviewChunk } from './RpPreviewChunk';

export const CmEditorComTabRpPreviewLine = ({
  line,
  ord,
  ordi,
  linei,
  showChords,
  state,
  underlineChanges,
}: ICmEditorComTabRpPreviewLineProps) => {
  const visibleLine = takeCmEditorComTabRpPreviewSegments(line, state);
  const text = takeCmEditorComTabRpPreviewTextSegments(line, state)
    .map(segment => segment.text)
    .join('');
  const chords = showChords
    ? makeCmEditorComTabRpLineChords(
        ord.com.getVowelPositions(text),
        ord.lineChordLabels(linei, ordi),
        ord.positions?.[linei],
        text.length,
      )
    : [];
  const chunks = makeCmEditorComTabRpPreviewLineChunks(
    visibleLine,
    chords,
    state === CmEditorComTabRpPreviewState.Original,
  );

  return (
    <div className="leading-[1.55em] whitespace-pre-wrap">
      {chunks.map((chunk, chunki) => (
        <CmEditorComTabRpPreviewChunk
          key={chunki}
          chunk={chunk}
          isDiff={state === CmEditorComTabRpPreviewState.Diff}
          underlineChanges={underlineChanges}
        />
      ))}
    </div>
  );
};
