import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { CmEditorComTabBroadcastLineSlideChangeMark } from './BroadcastLineSlideChangeMark';

export const CmEditorComTabBroadcastLineSlideChangeButtons = ({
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
    <CmEditorComTabBroadcastLineSlideChangeMark
      key={strId}
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strId={strId}
    />
  ));
