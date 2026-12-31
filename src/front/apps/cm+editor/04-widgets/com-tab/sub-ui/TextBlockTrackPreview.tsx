import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { useAtomValue } from 'atomaric';
import { twMerge } from 'tailwind-merge';
import { checkCmEditorComTabRpBlockHasNoChanges } from '../ui/rp/lib/hasNoChanges';
import { takeCmEditorComTabRpHiddenBlockClassName } from '../ui/rp/lib/hiddenBlocks.utils';
import { CmEditorComTabRpPreviewState } from '../ui/rp/lib/previewState.enum';
import { CmEditorComTabRpPreviewBlockContent } from '../ui/rp/ui/RpPreviewBlockContent';
import { ICmEditorComTabTextBlockTrackPreviewProps } from './TextBlockTrackPreview.model';

export const CmEditorComTabTextBlockTrackPreview = ({
  ccom,
  texti,
  blocks,
  showChords,
  state,
}: ICmEditorComTabTextBlockTrackPreviewProps) => {
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);
  const orders = ccom.orders ?? [];
  const previewBlock = blocks.find(({ ordw, segments }) => {
    const ord = orders.find(ord => ord.wid === ordw);

    return ord?.texti === texti && !checkCmEditorComTabRpBlockHasNoChanges(segments, true);
  });
  if (!previewBlock) return null;

  const ordi = orders.findIndex(ord => ord.wid === previewBlock.ordw);
  const ord = orders[ordi];
  if (!ord) return null;
  const underlineChanges = state === CmEditorComTabRpPreviewState.Text;

  return (
    <div
      {...ord.me.kind?.takeBlockAttributes(ord.me.leadOrd?.me.kind?.key)}
      className={twMerge(
        'composition-block styled-block text-left mb-3',
        showChords ? 'chorded-block' : 'without-chords',
        takeCmEditorComTabRpHiddenBlockClassName(ord, isShowHiddenBlocks),
      )}
    >
      <CmEditorComTabRpPreviewBlockContent
        block={{ ...previewBlock, errors: [] }}
        ord={ord}
        ordi={ordi}
        showChords={showChords}
        state={state}
        underlineChanges={underlineChanges}
      />
    </div>
  );
};
