import { CmEditorComTabBroadcastChunkTrackCopies } from './BroadcastChunkTrackCopies';
import { CmEditorComTabBroadcastTrackCopiesChunk } from './BroadcastTrackCopies.model';

export const CmEditorComTabBroadcastLineTrackCopies = ({
  chunk,
}: {
  chunk: CmEditorComTabBroadcastTrackCopiesChunk | nil;
}) =>
  !chunk?.length || (
    <div className="mt-2 flex flex-col gap-2 border-l-2 border-x2 pl-2 no-underline!">
      <CmEditorComTabBroadcastChunkTrackCopies chunk={chunk} />
    </div>
  );
