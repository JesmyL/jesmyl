import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { useCmEditorRpValidationConfig } from '$cm+editor/shared/api/useCmEditorRpValidationConfig';
import { useAtomValue } from 'atomaric';
import { makeCmEditorComTabRpCulpritRuleis } from './rp/lib/culpritRuleis';
import { cmEditorComTabRpEmptyRules } from './rp/lib/rules';
import { useCmEditorComTabRpLine } from './rp/lib/useRpLine';
import { useCmEditorComTabRpPreview } from './rp/lib/useRpPreview';
import { cmEditorComTabRpOpenedRuleiAtom } from './rp/state/atoms';
import { CmEditorComTabRpLinesToolbar } from './rp/ui/RpLinesToolbar';
import { CmEditorComTabRpRuleFullContent } from './rp/ui/RpRuleFullContent';
import { CmEditorComTabRpRulesList } from './rp/ui/RpRulesList';
import { CmEditorComTabRpWholeSongPreview } from './rp/ui/RpWholeSongPreview';

export const CmEditorComTabRp = ({ ccom }: { ccom: EditableCom }) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { line } = useCmEditorComTabRpLine(rules);
  const { blocks, isError } = useCmEditorComTabRpPreview({ ccom, rules, isTrack: line.isTrack, tail: line.tail });
  useCmEditorRpValidationConfig(useAtomValue(cmEditorComTabRpOpenedRuleiAtom) != null);

  return (
    <div className="flex custom-align-items w-full flex-col gap-3">
      <CmEditorComTabRpLinesToolbar
        rules={rules}
        isToggleDisabled={!rules.length}
      />
      <CmEditorComTabRpRulesList
        ccom={ccom}
        culpritRuleis={makeCmEditorComTabRpCulpritRuleis(blocks)}
      />
      <CmEditorComTabRpWholeSongPreview
        ccom={ccom}
        blocks={blocks}
        isError={isError}
        isTrack={line.isTrack}
      />
      <CmEditorComTabRpRuleFullContent
        ccom={ccom}
        previewBlocks={blocks}
      />
    </div>
  );
};
