import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastLineSlideChangeMark } from './BroadcastLineSlideChangeMark';

export const CmEditorComTabBroadcastLineSlideChangeButtons = ({
  ccom,
  slides,
  nameSpacei,
  strIds,
  marks,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strIds: CmBroadcastMonolineSlideOrdStrId[] | nil;
  marks: PRecord<string, CmComSlideChangeMark>;
}) =>
  strIds?.map(strId => (
    <CmEditorComTabBroadcastLineSlideChangeMark
      key={strId}
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strId={strId}
      marks={marks}
    />
  ));
