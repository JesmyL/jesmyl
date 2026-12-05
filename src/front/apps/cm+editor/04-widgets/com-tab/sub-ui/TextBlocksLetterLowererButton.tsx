import { Button } from '#shared/components';
import { Modal } from '#shared/ui/modal';
import { WithAtom } from '#shared/ui/WithAtom';
import { CmCom } from 'shared/const/cm/Com';
import { CmEditorComTabTextBlockWordLetterLowerer } from './TextBlockWordLetterLowerer';

export const CmEditorComTabTextBlocksLetterLowererButton = ({
  com,
  onUpdate,
}: {
  com: CmCom;
  onUpdate: () => void;
}) => (
  <WithAtom init={false}>
    {openAtom => (
      <>
        <Button
          onClick={openAtom.do.toggle}
          icon="TextFont"
        />
        <Modal openAtom={openAtom}>
          {isOpen =>
            isOpen && (
              <CmEditorComTabTextBlockWordLetterLowerer
                com={com}
                onUpdate={onUpdate}
              />
            )
          }
        </Modal>
      </>
    )}
  </WithAtom>
);
