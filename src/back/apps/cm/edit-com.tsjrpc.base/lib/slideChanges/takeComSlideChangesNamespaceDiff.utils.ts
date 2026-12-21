import { CmComSlideChangeMark, UserId } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { isComSlidesMatched } from './comSlideChangesSlides.utils';

export const takeSlideChangesNamespaceMarksDiff = (
  oldSlides: CmBroadcastMonolineSlide[],
  newSlides: CmBroadcastMonolineSlide[],
  prevMarks: PRecord<string, CmComSlideChangeMark>,
  editorId: UserId | nil,
) => {
  const marks = { ...prevMarks };

  oldSlides.forEach(oldSlide => {
    const strId = oldSlide.id;
    const newSlide =
      newSlides.find(newSlide => newSlide.id === oldSlide.id) ??
      newSlides.find(newSlide => isComSlidesMatched(oldSlide, newSlide));
    const mark = marks[strId];

    if (newSlide) {
      if (mark) {
        if (newSlide.text === mark.t) {
          delete marks[strId];
          return;
        }
        if (oldSlide.text !== newSlide.text && editorId != null) marks[strId] = { ...mark, au: editorId };
        return;
      }

      if (oldSlide.text !== newSlide.text && editorId != null) marks[strId] = { t: oldSlide.text, au: editorId };
      return;
    }

    if (!mark && editorId != null) marks[strId] = { t: oldSlide.text, au: editorId };
  });

  return marks;
};
