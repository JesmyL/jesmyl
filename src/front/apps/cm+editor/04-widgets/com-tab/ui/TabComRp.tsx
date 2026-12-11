import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { makeCmEditorComTabRpCulpritRuleis } from './rp/lib/culpritRuleis';
import { cmEditorComTabRpEmptyRules } from './rp/lib/rules';
import { useCmEditorComTabRpOptionSelection } from './rp/lib/useRpOptionSelection';
import { useCmEditorComTabRpOptionsStatuses } from './rp/lib/useRpOptionsStatuses';
import { useCmEditorComTabRpPreview } from './rp/lib/useRpPreview';
import { CmEditorComTabRpRuleFullContent } from './rp/ui/RpRuleFullContent';
import { CmEditorComTabRpRulesList } from './rp/ui/RpRulesList';
import { CmEditorComTabRpWholeSongPreview } from './rp/ui/RpWholeSongPreview';

export const CmEditorComTabRp = ({ ccom }: { ccom: EditableCom }) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;
  const { statuses } = useCmEditorComTabRpOptionsStatuses({ ccom, rules });
  const [option, setOption] = useCmEditorComTabRpOptionSelection(statuses);
  const tail = option?.tail ?? null;
  const { blocks, isError } = useCmEditorComTabRpPreview({ ccom, rules, isTrack: tail !== null, tail });

  return (
    <div className="flex custom-align-items w-full flex-col gap-3">
      <CmEditorComTabRpRulesList
        ccom={ccom}
        culpritRuleis={makeCmEditorComTabRpCulpritRuleis(blocks)}
      />
      <CmEditorComTabRpWholeSongPreview
        ccom={ccom}
        blocks={blocks}
        isError={isError}
        isTrack={tail !== null}
        statuses={statuses}
        option={option}
        onOptionChange={setOption}
      />
      <CmEditorComTabRpRuleFullContent
        ccom={ccom}
        previewBlocks={blocks}
      />
    </div>
  );
};
