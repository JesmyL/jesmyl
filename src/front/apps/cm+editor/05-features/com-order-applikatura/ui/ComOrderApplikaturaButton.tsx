import { translateEditorBase } from '#basis/locale';
import { useConfirm } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { cmEditComOrderClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { takeCmEditorComOrderApplikaturaState } from '../lib/takeOrderApplikaturaState';
import {
  CmEditorComOrderApplikaturaButtonProps,
  CmEditorComOrderApplikaturaButtonState,
} from '../model/ComOrderApplikatura.model';

export const CmEditorComOrderApplikaturaButton = ({ comw, ord }: CmEditorComOrderApplikaturaButtonProps) => {
  const confirm = useConfirm();
  const state = takeCmEditorComOrderApplikaturaState(ord);

  if (state === CmEditorComOrderApplikaturaButtonState.Hidden) return null;

  const isUnlink = state === CmEditorComOrderApplikaturaButtonState.Unlink;

  return (
    <TheIconButton
      icon={isUnlink ? 'Unlink02' : 'Cancel01'}
      className={isUnlink ? undefined : 'text-xKO'}
      onClick={async () => {
        const confirmKey = isUnlink
          ? EditorLocaleKey.CmEditorCreateOwnApplikatura
          : EditorLocaleKey.CmEditorRemoveOwnApplikatura;

        if (!(await confirm(translateEditorBase(confirmKey)))) return;

        const args = { comw, ordw: ord.wid };

        if (isUnlink) await cmEditComOrderClientTsjrpcMethods.copyOwnApplikatura(args);
        else await cmEditComOrderClientTsjrpcMethods.removeOwnApplikatura(args);
      }}
    />
  );
};
