import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabBroadcastChunkTrackCopies } from './BroadcastChunkTrackCopies';
import { CmEditorComTabBroadcastTrackCopiesChunk } from './BroadcastTrackCopies.model';

export const CmEditorComTabBroadcastLineTrackCopies = ({
  chunk,
  state,
}: {
  chunk: CmEditorComTabBroadcastTrackCopiesChunk | nil;
  state: CmEditorComTabRpPreviewState;
}) =>
  !chunk?.length || (
    <div className="mt-2 flex flex-col gap-2 border-l-2 border-x2 pl-2 no-underline!">
      <CmEditorComTabBroadcastChunkTrackCopies
        chunk={chunk}
        state={state}
      />
    </div>
  );
