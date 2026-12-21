import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { takeCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { EditableCom } from '$cm+editor/shared/classes/EditableCom';
import { CmEditorComTabBroadcastSlideChangeButtons } from './BroadcastSlideChangeButtons';
import { CmEditorComTabBroadcastSlidePreviewItem } from './BroadcastSlidePreviewItem';
import { takeCmEditorComTabBroadcastSlideChangePlacements } from './BroadcastSlideChanges.utils';

export const CmEditorComTabBroadcastSlidesPreview = ({
  ccom,
  slides,
  nameSpacei,
  isCanRead,
}: {
  ccom: EditableCom;
  slides: CmBroadcastMonolineSlide[];
  nameSpacei: number;
  isCanRead: boolean;
}) => {
  const placements = isCanRead
    ? takeCmEditorComTabBroadcastSlideChangePlacements(slides, takeCmComSlideChangesMarks(ccom.top.sc, nameSpacei))
    : null;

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
        />
      ))}
      <CmEditorComTabBroadcastSlideChangeButtons
        ccom={ccom}
        slides={slides}
        nameSpacei={nameSpacei}
        strIds={placements?.atEnd}
      />
    </>
  );
};
