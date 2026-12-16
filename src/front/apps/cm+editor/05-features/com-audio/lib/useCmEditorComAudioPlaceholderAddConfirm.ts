import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase, translateEditorBase } from '#basis/locale';
import { makeToastKOMoodConfig, useConfirm } from '#shared/ui/modal';
import { cmEditComExternalsClientTsjrpcMethods } from '$cm+editor/shared/lib/cm-editor.tsjrpc.methods';
import { useCallback } from 'react';
import { CmAudioTail, CmComAudioMarkSelector, CmComWid } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { checkIsNil } from 'shared/utils/checkIs';
import { toast } from 'sonner';

export const useCmEditorComAudioPlaceholderAddConfirm = (comw: CmComWid, src: CmAudioTail | nil) => {
  const confirm = useConfirm();
  const checkAccess = useCheckUserAccessRights();

  return useCallback(
    async (selector: CmComAudioMarkSelector) => {
      if (!checkAccess(AccessRightRule.CmComAudioMarks, CRUDOperation.C)) return;
      if (checkIsNil(src)) return;
      if (!(await confirm(translateEditorBase(EditorLocaleKey.CmEditorAddPlaceholderToSlide)))) return;

      try {
        await cmEditComExternalsClientTsjrpcMethods.updateAudioMarkPlaceholders({ comw, src, add: selector });
      } catch {
        toast(translateBase(BaseLocaleKey.Error), makeToastKOMoodConfig());
      }
    },
    [checkAccess, comw, confirm, src],
  );
};
