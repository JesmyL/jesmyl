import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { CmEditorComTabBroadcastSlideChangeButton } from './BroadcastSlideChangeButton';

export const CmEditorComTabBroadcastLineSlideChangeMark = ({
  ccom,
  slides,
  nameSpacei,
  strId,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strId: CmBroadcastMonolineSlideOrdStrId;
}) => (
  <>
    <hr />
    <CmEditorComTabBroadcastSlideChangeButton
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strId={strId}
      className="bg-xKO!"
    />
  </>
);
