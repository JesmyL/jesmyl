import { translateEditorBase } from '#basis/locale';
import { CmComOrderWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeCmEditorComTabRpBlockCulpritRuleis } from '../lib/culpritRuleis';
import { checkCmEditorComTabRpRuleIsSticky } from '../lib/lastIndex.utils';
import { makeCmEditorComTabRpRuleWithOptions, makeCmEditorComTabRpToggledOrderWids } from '../lib/rules';
import { CmEditorComTabRpPreviewBlockList } from './RpPreviewBlockList';
import { ICmEditorComTabRpRuleDiffPreviewProps } from './RpRuleDiffPreview.model';

export const CmEditorComTabRpRuleDiffPreview = ({
  ccom,
  blocks,
  previewBlocks,
  showChords,
  state,
  rule,
  options,
  rulei,
  onChange,
}: ICmEditorComTabRpRuleDiffPreviewProps) => {
  const { orderWids } = options;
  const isSticky = checkCmEditorComTabRpRuleIsSticky(rule);

  return (
    <div className="border-t border-x3 pt-2">
      {!orderWids.size && <div className="pb-2 text-xKO">{translateEditorBase(EditorLocaleKey.CmRpSelectOrders)}</div>}
      <CmEditorComTabRpPreviewBlockList
        ccom={ccom}
        blocks={blocks}
        showChords={showChords}
        state={state}
        orderWids={orderWids}
        isSticky={isSticky}
        culpritRuleisByOrdw={makeCmEditorComTabRpBlockCulpritRuleis(previewBlocks, rulei)}
        onToggleOrd={(wid: CmComOrderWid) =>
          onChange(
            makeCmEditorComTabRpRuleWithOptions(rule, {
              orderWids: makeCmEditorComTabRpToggledOrderWids(orderWids, wid),
            }),
          )
        }
        onLastIndexChange={(wid: CmComOrderWid, lastIndex: number) => {
          const nextOrderWids = new Map(orderWids);
          nextOrderWids.set(wid, lastIndex);
          onChange(makeCmEditorComTabRpRuleWithOptions(rule, { orderWids: nextOrderWids }));
        }}
      />
    </div>
  );
};
