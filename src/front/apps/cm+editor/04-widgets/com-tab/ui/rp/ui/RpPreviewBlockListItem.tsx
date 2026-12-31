import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { useAtomValue } from 'atomaric';
import { checkCmEditorComTabRpBlockHasNoChanges } from '../lib/hasNoChanges';
import { takeCmEditorComTabRpHiddenBlockClassName } from '../lib/hiddenBlocks.utils';
import { CmEditorComTabRpPreviewBlock } from './RpPreviewBlock';
import { ICmEditorComTabRpPreviewBlockListItemProps } from './RpPreviewBlockList.model';

export const CmEditorComTabRpPreviewBlockListItem = ({
  block,
  ord,
  ordi,
  showChords,
  state,
  orderWids,
  isSticky,
  culpritRuleisByOrdw,
  onToggleOrd,
  onLastIndexChange,
}: ICmEditorComTabRpPreviewBlockListItemProps) => {
  const isShowHiddenBlocks = useAtomValue(cmEditorShowHiddenBlocksAtom);
  const isBound = orderWids ? orderWids.has(block.ordw) : undefined;
  const lastIndex = orderWids?.get(block.ordw);
  return (
    <CmEditorComTabRpPreviewBlock
      key={block.ordw}
      block={block}
      ord={ord}
      ordi={ordi}
      showChords={showChords}
      state={state}
      hiddenClassName={takeCmEditorComTabRpHiddenBlockClassName(ord, isShowHiddenBlocks)}
      isBound={isBound}
      hasNoChanges={checkCmEditorComTabRpBlockHasNoChanges(block.segments, isBound)}
      culpritRuleis={isBound ? culpritRuleisByOrdw?.get(block.ordw) : undefined}
      onClick={onToggleOrd ? () => onToggleOrd(block.ordw) : undefined}
      lastIndex={lastIndex ?? 0}
      showLastIndexInput={!!isBound && (!!isSticky || (lastIndex ?? 0) > 0)}
      hasOrphanLastIndex={!isSticky && (lastIndex ?? 0) > 0}
      onLastIndexChange={onLastIndexChange ? value => onLastIndexChange(block.ordw, value) : undefined}
    />
  );
};
