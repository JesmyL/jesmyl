import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmEditorComTabRpDefaultRule, cmEditorComTabRpEmptyRules } from '../lib/rules';
import { makeCmEditorComTabRpSaveRules } from '../lib/persist';
import { CmEditorComTabRpRuleRow } from './RpRuleRow';

export const CmEditorComTabRpRulesList = ({
  ccom,
  culpritRuleis,
}: {
  ccom: EditableCom;
  culpritRuleis: Set<number>;
}) => {
  const rules = ccom.top.rp ?? cmEditorComTabRpEmptyRules;

  return (
    <div className="flex flex-col">
      {rules.map((rule, rulei) => (
        <CmEditorComTabRpRuleRow
          key={rulei}
          ccom={ccom}
          rules={rules}
          rule={rule}
          rulei={rulei}
          isCulprit={culpritRuleis.has(rulei)}
        />
      ))}
      <Button
        icon="PlusSign"
        className="mt-2 self-start"
        onClick={() => makeCmEditorComTabRpSaveRules(ccom, [...rules, cmEditorComTabRpDefaultRule])}
      >
        {translateEditorBase(EditorLocaleKey.CmRpAddRule)}
      </Button>
    </div>
  );
};
