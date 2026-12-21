import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { makeCmComTextInnerHtmlProp } from 'shared/utils/cm/com/const';
import { CmEditorComTabBroadcastSlideChangeButtons } from './BroadcastSlideChangeButtons';

export const CmEditorComTabBroadcastSlidePreviewItem = ({
  ccom,
  slides,
  nameSpacei,
  slide,
  aboveStrIds,
  afterStrIds,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  slide: CmBroadcastMonolineSlide;
  aboveStrIds: CmBroadcastMonolineSlideOrdStrId[] | nil;
  afterStrIds: CmBroadcastMonolineSlideOrdStrId[] | nil;
}) => (
  <>
    <CmEditorComTabBroadcastSlideChangeButtons
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strIds={aboveStrIds}
    />
    <div
      className="my-5 white-pre"
      {...makeCmComTextInnerHtmlProp(slide.text)}
    />
    <CmEditorComTabBroadcastSlideChangeButtons
      ccom={ccom}
      slides={slides}
      nameSpacei={nameSpacei}
      strIds={afterStrIds}
    />
  </>
);
