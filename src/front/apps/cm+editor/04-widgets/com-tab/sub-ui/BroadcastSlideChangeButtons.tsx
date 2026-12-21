import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { CmEditorComTabBroadcastSlideChangeButton } from './BroadcastSlideChangeButton';

export const CmEditorComTabBroadcastSlideChangeButtons = ({
  ccom,
  slides,
  nameSpacei,
  strIds,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strIds: CmBroadcastMonolineSlideOrdStrId[] | nil;
}) =>
  strIds?.map(strId => (
    <CmEditorComTabBroadcastSlideChangeButton
      key={strId}
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strId={strId}
    />
  ));
