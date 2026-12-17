import { CmEditorComTabRpPreviewBlockListItem } from './RpPreviewBlockListItem';
import { ICmEditorComTabRpPreviewBlockListProps } from './RpPreviewBlockList.model';

export const CmEditorComTabRpPreviewBlockList = ({
  ccom,
  blocks,
  showChords,
  state,
  orderWids,
  isSticky,
  culpritRuleisByOrdw,
  onToggleOrd,
  onLastIndexChange,
}: ICmEditorComTabRpPreviewBlockListProps) => {
  const orders = ccom.orders ?? [];
  return (
    <div className="w-full text-left">
      {blocks.map(block => {
        const ordi = orders.findIndex(ord => ord.wid === block.ordw);
        const ord = orders[ordi];
        if (!ord) return null;
        return (
          <CmEditorComTabRpPreviewBlockListItem
            key={block.ordw}
            block={block}
            ord={ord}
            ordi={ordi}
            showChords={showChords}
            state={state}
            orderWids={orderWids}
            isSticky={isSticky}
            culpritRuleisByOrdw={culpritRuleisByOrdw}
            onToggleOrd={onToggleOrd}
            onLastIndexChange={onLastIndexChange}
          />
        );
      })}
    </div>
  );
};
