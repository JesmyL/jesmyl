import { CmComRpPreviewSegmentKind } from 'shared/api/tsjrpc/cm/edit-com.rp.enum';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { twMerge } from 'tailwind-merge';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { ICmEditorComTabBroadcastRpTextProps } from './BroadcastRpText.model';

export const CmEditorComTabBroadcastRpText = ({ text, segments, state }: ICmEditorComTabBroadcastRpTextProps) =>
  segments ? (
    <>
      {segments.map(({ kind, text }, i) => {
        const isRemoved = kind === CmComRpPreviewSegmentKind.Removed;
        if (isRemoved && state === CmEditorComTabRpPreviewState.Text) return null;

        return (
          <span
            key={i}
            className={twMerge(
              state === CmEditorComTabRpPreviewState.Diff && isRemoved && 'text-xKO',
              state === CmEditorComTabRpPreviewState.Diff && kind === CmComRpPreviewSegmentKind.Added && 'text-xOK',
              state === CmEditorComTabRpPreviewState.Text && kind === CmComRpPreviewSegmentKind.Added && 'underline',
            )}
            {...makeCmComTextInnerHtmlProp(text)}
          />
        );
      })}
    </>
  ) : (
    <span {...makeCmComTextInnerHtmlProp(text)} />
  );
