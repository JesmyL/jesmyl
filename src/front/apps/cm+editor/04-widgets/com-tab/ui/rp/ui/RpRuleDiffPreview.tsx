import { translateEditorBase } from '#basis/locale';
import { CmComOrderWid } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeCmEditorComTabRpBlockCulpritRuleis } from '../lib/culpritRuleis';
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

  return (
    <div className="border-t border-x3 pt-2">
      {orderWids.size ? null : (
        <div className="pb-2 text-xKO">{translateEditorBase(EditorLocaleKey.CmRpSelectOrders)}</div>
      )}
      <CmEditorComTabRpPreviewBlockList
        ccom={ccom}
        blocks={blocks}
        showChords={showChords}
        state={state}
        orderWids={orderWids}
        culpritRuleisByOrdw={makeCmEditorComTabRpBlockCulpritRuleis(previewBlocks, rulei)}
        onToggleOrd={(wid: CmComOrderWid) =>
          onChange(
            makeCmEditorComTabRpRuleWithOptions(rule, {
              orderWids: makeCmEditorComTabRpToggledOrderWids(orderWids, wid),
            }),
          )
        }
      />
    </div>
  );
};
