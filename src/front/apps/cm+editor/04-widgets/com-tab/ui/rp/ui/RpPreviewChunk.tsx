import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { twMerge } from 'tailwind-merge';
import { ICmEditorComTabRpPreviewLineChunk } from '../lib/lineChunks.model';

export const CmEditorComTabRpPreviewChunk = ({
  chunk,
  isDiff,
  underlineChanges,
  highlightFrom,
}: {
  chunk: ICmEditorComTabRpPreviewLineChunk;
  isDiff: boolean;
  underlineChanges?: boolean;
  highlightFrom?: number;
}) => {
  const hasHighlightedChars = highlightFrom != null && chunk.baseOffset != null;

  return (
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
            underlineChanges && chunk.kind === CmComRpPreviewSegmentKind.Added && 'underline',
          )}
        >
          {hasHighlightedChars
            ? chunk.text.split('').map((char, chari) => (
                <span
                  key={chari}
                  className={(chunk.baseOffset as number) + chari >= (highlightFrom as number) ? 'bg-x7' : undefined}
                >
                  {char}
                </span>
              ))
            : chunk.text}
        </span>
      )}
    </span>
  );
};
