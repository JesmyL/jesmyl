import { translateBase, translateEditorBase } from '#basis/locale';
import { Button } from '#shared/components/ui/button';
import { ConfirmContent } from '#shared/ui/modal';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComTextReplacementRule } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { makeCmEditorComTabRpSaveRules } from '../lib/persist';
import { makeCmEditorComTabRpRemovedRule } from '../lib/rules';
import { cmEditorComTabRpOpenedRuleiAtom } from '../state/atoms';

export const CmEditorComTabRpRuleDeleteButton = ({
  ccom,
  rules,
  rulei,
}: {
  ccom: EditableCom;
  rules: CmComTextReplacementRule[];
  rulei: number;
}) => (
  <ConfirmContent
    confirm={translateEditorBase(EditorLocaleKey.CmRpRemoveRule)}
    content={onConfirm => (
      <Button
        icon="Delete01"
        className="mt-2 self-start text-xKO"
        onClick={async () => {
          if (!(await onConfirm())) return;

          makeCmEditorComTabRpSaveRules(ccom, makeCmEditorComTabRpRemovedRule(rules, rulei));
          cmEditorComTabRpOpenedRuleiAtom.set(null);
        }}
      >
        {translateBase(BaseLocaleKey.Delete)}
      </Button>
    )}
  />
);
