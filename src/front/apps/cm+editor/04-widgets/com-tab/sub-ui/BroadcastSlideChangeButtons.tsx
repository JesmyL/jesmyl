import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastSlideChangeButton } from './BroadcastSlideChangeButton';

export const CmEditorComTabBroadcastSlideChangeButtons = ({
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
    <CmEditorComTabBroadcastSlideChangeButton
      key={strId}
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strId={strId}
      marks={marks}
    />
  ));
