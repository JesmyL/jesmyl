import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateEditorBase } from '#basis/locale';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { Modal } from '#shared/ui/modal';
import { BottomPopupItem } from '#shared/ui/popup/bottom-popup/BottomPopupItem';
import { CmEditorComCreate, CmEditorComRemovedComsModalInner } from '$cm+editor/widgets/com';
import { Atom, atom } from 'atomaric';
import { useEffect } from 'react';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';

let isRemovedComsOpenAtom: Atom<boolean>;
let isComCreatorOpenAtom: Atom<boolean>;

export const CmEditorComListEditMore = ({ onClose }: { onClose(is: boolean): void }) => {
  isRemovedComsOpenAtom ??= atom(false);
  isComCreatorOpenAtom ??= atom(false);

  const checkAccess = useCheckUserAccessRights();

  useEffect(() => isComCreatorOpenAtom.subscribe(onClose), [onClose]);

  return (
    <>
      {checkAccess(AccessRightRule.CmCom, CRUDOperation.C) && (
        <>
          <BottomPopupItem
            id="create-com-button"
            icon="PlusSignCircle"
            title={translateEditorBase(EditorLocaleKey.CmEditorNewCom)}
            onClick={isComCreatorOpenAtom.do.toggle}
          />
          <FullContent openAtom={isComCreatorOpenAtom}>
            <CmEditorComCreate openAtom={isComCreatorOpenAtom} />
          </FullContent>
        </>
      )}
      {checkAccess(AccessRightRule.CmCom, CRUDOperation.D) && (
        <>
          <BottomPopupItem
            id="create-com-button"
            icon="FileRemove"
            title={translateEditorBase(EditorLocaleKey.CmEditRemovedComs)}
            onClick={isRemovedComsOpenAtom.do.toggle}
          />
          <Modal openAtom={isRemovedComsOpenAtom}>
            <CmEditorComRemovedComsModalInner />
          </Modal>
        </>
      )}
    </>
  );
};
