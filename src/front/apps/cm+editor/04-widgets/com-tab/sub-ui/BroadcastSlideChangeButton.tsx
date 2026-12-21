import { Modal } from '#shared/ui/modal';
import { TheIconButton } from '#shared/ui/the-icon/TheIconButton';
import { WithAtom } from '#shared/ui/WithAtom';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { CmEditorComTabBroadcastSlideChangeModal } from './BroadcastSlideChangeModal';

export const CmEditorComTabBroadcastSlideChangeButton = ({
  ccom,
  slides,
  nameSpacei,
  strId,
  className,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strId: CmBroadcastMonolineSlideOrdStrId;
  className?: string;
}) => {
  const mark = takeCmComSlideChangesMarks(ccom.top.sc, nameSpacei)[strId];
  if (!mark) return null;

  return (
    <WithAtom init={false}>
      {openAtom => (
        <>
          <TheIconButton
            icon="CreditCardChange"
            className={className}
            onClick={openAtom.do.toggle}
          />
          <Modal openAtom={openAtom}>
            <CmEditorComTabBroadcastSlideChangeModal
              ccom={ccom}
              slides={slides}
              nameSpacei={nameSpacei}
              strId={strId}
              mark={mark}
              onClose={openAtom.reset}
            />
          </Modal>
        </>
      )}
    </WithAtom>
  );
};
