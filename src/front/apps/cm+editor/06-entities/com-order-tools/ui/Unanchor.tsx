import { translateEditorBase } from '#basis/locale';
import { ChordVisibleVariant } from '#shared/model/cm/Cm.model';
import { Modal, ModalBody, ModalHeader } from '#shared/ui/modal';
import { BottomPopupItem } from '#shared/ui/popup/bottom-popup/BottomPopupItem';
import { TheCmComOrder } from '$cm/ext';
import { Atom, atom } from 'atomaric';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { cmComOrderCheckRepeatsHavePortalHalves } from 'shared/utils/cm/repeat-keys';
import { CmEditorComOrderToolsProps } from '../model';
import { CmEditorComOrderToolsUnanchorKinds } from './UnanchorKinds';

let isModalOpenAtom: Atom<boolean>;

export const CmEditorComOrderToolsUnanchor = ({ com, ord, ordi }: CmEditorComOrderToolsProps) => {
  if (!ord.isAnchor || ord.me.targetOrd == null) return null;
  if (cmComOrderCheckRepeatsHavePortalHalves(ord.me.source?.top.r)) return null;

  isModalOpenAtom ??= atom(false);

  return (
    <>
      <BottomPopupItem
        icon="Unlink02"
        title={translateEditorBase(EditorLocaleKey.CmEditorUnsetAnchor)}
        onClick={isModalOpenAtom.do.toggle}
      />

      <Modal openAtom={isModalOpenAtom}>
        <ModalHeader>{translateEditorBase(EditorLocaleKey.CmEditorUnsetAnchor)}</ModalHeader>
        <ModalBody>
          <TheCmComOrder
            ord={ord}
            ordi={ordi}
            chordVisibleVariant={ChordVisibleVariant.Maximal}
            com={com}
          />
          <CmEditorComOrderToolsUnanchorKinds
            com={com}
            ord={ord}
            ordi={ordi}
            onDone={isModalOpenAtom.reset}
          />
        </ModalBody>
      </Modal>
    </>
  );
};
