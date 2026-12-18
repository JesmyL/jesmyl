import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabBroadcastRpText } from './BroadcastRpText';
import { CmEditorComTabBroadcastTrackCopiesChunk } from './BroadcastTrackCopies.model';

export const CmEditorComTabBroadcastChunkTrackCopies = ({
  chunk,
  state,
}: {
  chunk: CmEditorComTabBroadcastTrackCopiesChunk;
  state: CmEditorComTabRpPreviewState;
}) => (
  <div className="flex flex-col gap-1">
    {chunk.map(({ tail, rpText, rawText, segments }, fragmenti) => (
      <div
        key={fragmenti}
        className="flex flex-wrap items-baseline gap-3"
      >
        <span className="shrink-0 text-xs opacity-60">{tail}</span>
        <span className="whitespace-pre-wrap rounded bg-x2 px-1">
          {state === CmEditorComTabRpPreviewState.Original ? (
            <span {...makeCmComTextInnerHtmlProp(rawText)} />
          ) : (
            <CmEditorComTabBroadcastRpText
              text={rpText}
              segments={segments}
              state={state}
            />
          )}
        </span>
      </div>
    ))}
  </div>
);
