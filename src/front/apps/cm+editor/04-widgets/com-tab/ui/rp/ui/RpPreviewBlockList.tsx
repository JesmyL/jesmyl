import { CmComOrderWid } from 'shared/api';
import { CmComRpPreviewBlock } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { checkCmEditorComTabRpBlockHasNoChanges } from '../lib/hasNoChanges';
import { CmEditorComTabRpPreviewState } from '../lib/previewState.enum';
import { CmEditorComTabRpPreviewBlock } from './RpPreviewBlock';
export const CmEditorComTabRpPreviewBlockList = ({
  ccom,
  blocks,
  showChords,
  state,
  orderWids,
  culpritRuleisByOrdw,
  onToggleOrd,
}: {
  ccom: EditableCom;
  blocks: CmComRpPreviewBlock[];
  showChords: boolean;
  state: CmEditorComTabRpPreviewState;
  orderWids?: Set<CmComOrderWid>;
  culpritRuleisByOrdw?: Map<CmComOrderWid, number[]>;
  onToggleOrd?: (wid: CmComOrderWid) => void;
}) => {
  const orders = ccom.orders ?? [];
  return (
    <div className="w-full text-left">
      {blocks.map(block => {
        const ordi = orders.findIndex(ord => ord.wid === block.ordw),
          ord = orders[ordi];
        if (!ord) return null;
        const isBound = orderWids ? orderWids.has(block.ordw) : undefined;
        const hasNoChanges = checkCmEditorComTabRpBlockHasNoChanges(block.segments, isBound);
        return (
          <CmEditorComTabRpPreviewBlock
            key={block.ordw}
            block={block}
            ord={ord}
            ordi={ordi}
            showChords={showChords}
            state={state}
            isBound={isBound}
            hasNoChanges={hasNoChanges}
            culpritRuleis={isBound ? culpritRuleisByOrdw?.get(block.ordw) : undefined}
            onClick={onToggleOrd ? () => onToggleOrd(block.ordw) : undefined}
          />
        );
      })}
    </div>
  );
};
