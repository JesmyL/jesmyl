import { CmComSlideChangeMark, UserId } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { isComSlidesMatched } from './comSlideChangesSlides.utils';
import {
  makeComSlideChangeMark,
  overwriteComSlideChangeMark,
  takeComSlideMarkComparison,
  takeComSlideTextComparison,
} from './takeComSlideChangesComparison.utils';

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

    if (!newSlide) {
      if (!mark && editorId != null) marks[strId] = makeComSlideChangeMark(oldSlide, editorId);
      return;
    }

    if (!mark) {
      if (editorId != null && takeComSlideTextComparison(oldSlide) !== takeComSlideTextComparison(newSlide))
        marks[strId] = makeComSlideChangeMark(oldSlide, editorId);
      return;
    }

    const newText = takeComSlideTextComparison(newSlide);
    if (newText === takeComSlideMarkComparison(mark)) {
      delete marks[strId];
      return;
    }

    if (editorId != null && takeComSlideTextComparison(oldSlide) !== newText)
      marks[strId] = overwriteComSlideChangeMark(mark, editorId);
  });

  return marks;
};
