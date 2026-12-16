import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { Bool } from 'shared/enums';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabTextBlocksLetterLowererButton } from './TextBlocksLetterLowererButton';

export const CmEditorComTabTextBlocksToolbar = ({ ccom, onUpdate }: { ccom: EditableCom; onUpdate: () => void }) => {
  const checkAccess = useCheckUserAccessRights();

  return (
    <>
      {checkAccess(AccessRightRule.CmCom, CRUDOperation.D) && (
        <div className="flex gap-3">
          <CmEditorComTabTextBlocksLetterLowererButton
            com={ccom}
            onUpdate={onUpdate}
          />
        </div>
      )}
      {checkAccess(AccessRightRule.CmComTexts, CRUDOperation.C) && (
        <TheIconButton
          icon="PlusSignCircle"
          confirm={translateEditorBase(EditorLocaleKey.CmEditorInsertNewBlock, { v: Bool.True })}
          onClick={() => cmEditComClientTsjrpcMethods.insertTextBlock({ value: '', comw: ccom.wid, insertToi: 0 })}
        />
      )}
    </>
  );
};
