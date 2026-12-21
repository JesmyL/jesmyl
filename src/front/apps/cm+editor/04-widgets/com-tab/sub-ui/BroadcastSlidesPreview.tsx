import { CmComSlideChangeMark } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastSlideChangeButtons } from './BroadcastSlideChangeButtons';
import { CmEditorComTabBroadcastSlidePreviewItem } from './BroadcastSlidePreviewItem';
import { takeCmEditorComTabBroadcastSlideChangePlacements } from './BroadcastSlideChanges.utils';

export const CmEditorComTabBroadcastSlidesPreview = ({
  ccom,
  slides,
  nameSpacei,
  isCanRead,
  marks,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  isCanRead: boolean;
  marks: PRecord<string, CmComSlideChangeMark>;
}) => {
  const placements = isCanRead ? takeCmEditorComTabBroadcastSlideChangePlacements(slides, marks) : null;

  return (
    <>
      {slides.map((slide, slidei) => (
        <CmEditorComTabBroadcastSlidePreviewItem
          key={slidei}
          ccom={ccom}
          slides={slides}
          nameSpacei={nameSpacei}
          slide={slide}
          aboveStrIds={placements?.aboveByItem.get(slide)}
          afterStrIds={placements?.afterByItem.get(slide)}
          marks={marks}
        />
      ))}
      <CmEditorComTabBroadcastSlideChangeButtons
        ccom={ccom}
        slides={slides}
        nameSpacei={nameSpacei}
        strIds={placements?.atEnd}
        marks={marks}
      />
    </>
  );
};
