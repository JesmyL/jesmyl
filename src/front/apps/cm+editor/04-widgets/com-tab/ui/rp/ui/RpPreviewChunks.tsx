import { ICmEditorComTabRpPreviewLineChunk } from '../lib/lineChunks.model';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import { CmEditorComTabRpPreviewChunk } from './RpPreviewChunk';

export const CmEditorComTabRpPreviewChunks = ({
  chunks,
  state,
  underlineChanges,
  baseOffset,
  highlightLastIndex,
  lineEndMarker,
}: {
  chunks: ICmEditorComTabRpPreviewLineChunk[];
  state: CmEditorComTabRpPreviewState;
  underlineChanges?: boolean;
  baseOffset?: number;
  highlightLastIndex?: number | nil;
  lineEndMarker?: number | nil;
}) => (
  <div className="leading-[1.55em] whitespace-pre-wrap">
    {chunks.map((chunk, chunki) => (
      <CmEditorComTabRpPreviewChunk
        key={chunki}
        chunk={chunk}
        isDiff={state === CmEditorComTabRpPreviewState.Diff}
        underlineChanges={underlineChanges}
        highlightFrom={highlightLastIndex == null ? undefined : highlightLastIndex - (baseOffset ?? 0)}
      />
    ))}
    {lineEndMarker != null && <span className="ml-1 align-top text-[0.6em] text-x3 select-none">{lineEndMarker}</span>}
  </div>
);
