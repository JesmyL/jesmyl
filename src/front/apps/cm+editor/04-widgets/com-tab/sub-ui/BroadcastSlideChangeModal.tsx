import { ModalFooter } from '#shared/ui/modal';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { CmEditorComTabBroadcastSlideChangeModalBody } from './BroadcastSlideChangeModalBody';
import { CmEditorComTabBroadcastSlideChangeRemoveButton } from './BroadcastSlideChangeRemoveButton';

export const CmEditorComTabBroadcastSlideChangeModal = ({
  ccom,
  slides,
  nameSpacei,
  strId,
  mark,
  onClose,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strId: CmBroadcastMonolineSlideOrdStrId;
  mark: CmComSlideChangeMark;
  onClose: () => void;
}) => (
  <>
    <CmEditorComTabBroadcastSlideChangeModalBody
      mark={mark}
      slides={slides}
      strId={strId}
    />
    <ModalFooter>
      <CmEditorComTabBroadcastSlideChangeRemoveButton
        comw={ccom.wid}
        nameSpacei={nameSpacei}
        strId={strId}
        onClose={onClose}
      />
    </ModalFooter>
  </>
);
