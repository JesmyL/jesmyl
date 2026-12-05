import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { twMerge } from 'tailwind-merge';
import { ICmEditorComTabRpPreviewLineChunk } from '../lib/lineChunks';

export const CmEditorComTabRpPreviewChunk = ({
  chunk,
  isDiff,
}: {
  chunk: ICmEditorComTabRpPreviewLineChunk;
  isDiff: boolean;
}) => (
  <span>
    {chunk.chord && (
      <span className="relative">
        <span className="absolute bottom-full left-0 whitespace-nowrap text-[0.7em] leading-none text-x7">
          {chunk.chord}
        </span>
      </span>
    )}
    {chunk.text && (
      <span
        className={twMerge(
          isDiff && chunk.kind === CmComRpPreviewSegmentKind.Added && 'text-xOK',
          isDiff && chunk.kind === CmComRpPreviewSegmentKind.Removed && 'text-xKO',
          isDiff && chunk.isPrev && 'underline',
        )}
      >
        {chunk.text}
      </span>
    )}
  </span>
);
