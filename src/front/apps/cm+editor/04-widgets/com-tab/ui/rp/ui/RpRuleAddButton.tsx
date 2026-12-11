import { translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeCmEditorComTabRpSaveRules } from '../lib/persist';
import { cmEditorComTabRpDefaultRule } from '../lib/rules';

export const CmEditorComTabRpRuleAddButton = ({
  ccom,
  rules,
}: {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
}) => (
  <Button
    icon="PlusSign"
    className="mt-2 self-start"
    onClick={() => makeCmEditorComTabRpSaveRules(ccom, [...rules, cmEditorComTabRpDefaultRule])}
  >
    {translateEditorBase(EditorLocaleKey.CmRpAddRule)}
  </Button>
);
