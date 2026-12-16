import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { Bool } from 'shared/enums';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

export const CmEditorComTabTextBlockInsertButton = ({ ccom, texti }: { ccom: EditableCom; texti: number }) => {
  const checkAccess = useCheckUserAccessRights();

  if (!checkAccess(AccessRightRule.CmComTexts, CRUDOperation.C)) return null;

  return (
    <TheIconButton
      icon="PlusSignCircle"
      confirm={translateEditorBase(EditorLocaleKey.CmEditorInsertNewBlock, { v: Bool.False })}
      onClick={() => cmEditComClientTsjrpcMethods.insertTextBlock({ value: '', comw: ccom.wid, insertToi: texti + 1 })}
    />
  );
};
