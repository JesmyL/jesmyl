import {
  makeCmEditorComTabRpPreviewLineChunks,
  makeCmEditorComTabRpPreviewSegmentBaseOffsets,
} from '../lib/lineChunks';
import { takeCmEditorComTabRpLineEndMarker } from '../lib/lineEndMarker.utils';
import { makeCmEditorComTabRpLineChords } from '../lib/makeLineChords';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import {
  takeCmEditorComTabRpPreviewSegments,
  takeCmEditorComTabRpPreviewTextSegments,
} from '../lib/previewState.utils';
import { ICmEditorComTabRpPreviewLineProps } from './RpPreviewBlock.model';
import { CmEditorComTabRpPreviewChunks } from './RpPreviewChunks';

export const CmEditorComTabRpPreviewLine = (props: ICmEditorComTabRpPreviewLineProps) => {
  const { line, ord, ordi, linei, showChords, state } = props;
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
    makeCmEditorComTabRpPreviewSegmentBaseOffsets(line),
  );
  const lineEndMarker = props.isLastIndexFocused
    ? takeCmEditorComTabRpLineEndMarker(line, props.baseOffset ?? 0)
    : null;

  return (
    <CmEditorComTabRpPreviewChunks
      chunks={chunks}
      state={state}
      underlineChanges={props.underlineChanges}
      baseOffset={props.baseOffset}
      highlightLastIndex={props.highlightLastIndex}
      lineEndMarker={lineEndMarker}
    />
  );
};
