import { CmComSlideChangeMark, UserId } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { takeCmBroadcastMonolineSlideUndecoratedText } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideTexts.utils';
import { makeRegExp } from 'regexpert';
import { comNbsp } from 'shared/utils/cm/com/const';

const takeComparisonText = (text: string) =>
  text
    .replaceAll(comNbsp, ' ')
    .replace(makeRegExp('/[ \\t]+/g'), ' ')
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .trim();

// Сравнение недекорированного текста фрагмента слайда, обе стороны приводятся к одной форме — решение разработчика 2026-12-29
export const takeComSlideTextComparison = (slide: CmBroadcastMonolineSlide) =>
  takeComparisonText(takeCmBroadcastMonolineSlideUndecoratedText(slide));

export const takeComSlideMarkComparison = (mark: CmComSlideChangeMark) => takeComparisonText(mark.t);

export const makeComSlideChangeMark = (slide: CmBroadcastMonolineSlide, editorId: UserId): CmComSlideChangeMark => ({
  t: takeCmBroadcastMonolineSlideUndecoratedText(slide),
  au: editorId,
});

export const overwriteComSlideChangeMark = (mark: CmComSlideChangeMark, editorId: UserId): CmComSlideChangeMark => ({
  t: mark.t,
  au: editorId,
});
