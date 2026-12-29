import { translateEditorBase } from '#basis/locale';
import { Modal, ModalBody, ModalHeader } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { atom } from 'atomaric';
import { useState } from 'react';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { CmEditorComTabRpHelpLine } from './RpHelpLine';

export const CmEditorComTabRpHelpButton = ({
  titleKey,
  helpText,
}: {
  titleKey: EditorLocaleKey.CmRpReplaceToHelpTitle | EditorLocaleKey.CmRpRegExpHelpTitle;
  helpText: string | nil;
}) => {
  const [openAtom] = useState(() => atom(false));

  return (
    <>
      <TheIconButton
        icon="HelpCircle"
        className="self-end"
        disabled={!helpText}
        onClick={openAtom.do.toggle}
      />
      <Modal openAtom={openAtom}>
        <ModalHeader>{translateEditorBase(titleKey)}</ModalHeader>
        <ModalBody className="flex flex-col gap-1">
          {helpText?.split('\n').map((line, linei) => (
            <CmEditorComTabRpHelpLine
              key={linei}
              line={line}
            />
          ))}
        </ModalBody>
      </Modal>
    </>
  );
};
