import { CmEditorComTabBroadcastTrackCopiesChunk } from './BroadcastTrackCopies.model';

export const CmEditorComTabBroadcastChunkTrackCopies = ({
  chunk,
}: {
  chunk: CmEditorComTabBroadcastTrackCopiesChunk;
}) => (
  <div className="flex flex-col gap-1">
    {chunk.map(({ tail, text }, fragmenti) => (
      <div
        key={fragmenti}
        className="flex flex-wrap items-baseline gap-3"
      >
        <span className="shrink-0 text-xs opacity-60">{tail}</span>
        <span className="whitespace-pre-wrap rounded bg-x2 px-1">{text}</span>
      </div>
    ))}
  </div>
);
