import { CmComSlideChangeMark, UserId } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { isComSlidesMatched } from './comSlideChangesSlides.utils';
import {
  makeComSlideChangeMark,
  overwriteComSlideChangeMark,
  takeComSlideComparisonText,
  takeComSlideMarkComparison,
} from './takeComSlideChangesComparison.utils';

export const takeSlideChangesNamespaceMarksDiff = (
  oldSlides: CmBroadcastMonolineSlide[],
  newSlides: CmBroadcastMonolineSlide[],
  prevMarks: PRecord<string, CmComSlideChangeMark>,
  editorId: UserId | nil,
  isTextTrigger: boolean,
) => {
  const marks = { ...prevMarks };

  oldSlides.forEach(oldSlide => {
    const strId = oldSlide.id;
    const newSlide =
      newSlides.find(newSlide => newSlide.id === oldSlide.id) ??
      newSlides.find(newSlide => isComSlidesMatched(oldSlide, newSlide));
    const mark = marks[strId];
    const oldText = takeComSlideComparisonText(oldSlide, isTextTrigger);

    if (newSlide) {
      const newText = takeComSlideComparisonText(newSlide, isTextTrigger);

      if (mark) {
        if (newText === takeComSlideMarkComparison(mark, newSlide, isTextTrigger)) {
          delete marks[strId];
          return;
        }
        if (oldText !== newText && editorId != null)
          marks[strId] = overwriteComSlideChangeMark(mark, oldSlide, editorId);
        return;
      }

      if (oldText !== newText && editorId != null) marks[strId] = makeComSlideChangeMark(oldSlide, editorId);
      return;
    }

    if (!mark && editorId != null) marks[strId] = makeComSlideChangeMark(oldSlide, editorId);
  });

  return marks;
};
