import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastSlideChangeButton } from './BroadcastSlideChangeButton';

export const CmEditorComTabBroadcastLineSlideChangeMark = ({
  ccom,
  slides,
  nameSpacei,
  strId,
  marks,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  strId: CmBroadcastMonolineSlideOrdStrId;
  marks: PRecord<string, CmComSlideChangeMark>;
}) => (
  <div className="block w-full">
    <hr />
    <CmEditorComTabBroadcastSlideChangeButton
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strId={strId}
      marks={marks}
      className="text-xKO"
    />
  </div>
);
