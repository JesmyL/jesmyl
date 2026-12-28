import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase, translateEditorBase } from '#basis/locale';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { cmEditComClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { removedCompositionsAtom } from '$cm+editor/shared/state/com';
import { CmComWid } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';

export const CmEditorComRemove = (props: { comw: CmComWid; name: string; isHidden: boolean; isRemoved: boolean }) => {
  const checkAccess = useCheckUserAccessRights();

  if (props.isRemoved)
    return (
      checkAccess(AccessRightRule.CmCom, CRUDOperation.C) && (
        <TheIconButton
          icon="MapsRefresh"
          className="text-xOK"
          postfix={translateEditorBase(EditorLocaleKey.CmComeBack)}
          onClick={() => cmEditComClientTsjrpcMethods.bringBackToLife({ comw: props.comw })}
        />
      )
    );

  return (
    checkAccess(AccessRightRule.CmCom, CRUDOperation.D) && (
      <TheIconButton
        icon="Delete01"
        className="text-xKO"
        confirm={<>{translateEditorBase(EditorLocaleKey.DeleteX, { x: props.name })}</>}
        postfix={translateBase(BaseLocaleKey.Delete)}
        onClick={() => {
          if (!props.isHidden) removedCompositionsAtom.set(prev => ({ ...prev, [props.comw]: props.name }));
          return cmEditComClientTsjrpcMethods.remove({ comw: props.comw });
        }}
      />
    )
  );
};
