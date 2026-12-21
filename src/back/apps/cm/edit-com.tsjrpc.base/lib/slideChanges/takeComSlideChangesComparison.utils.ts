import { CmComSlideChangeMark, CmComTextReplacementScope, UserId } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import {
  takeCmBroadcastMonolineSlideRawLine,
  takeCmBroadcastMonolineSlideUndecoratedText,
} from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideTexts.utils';
import { takeCmComCleanLineText } from 'shared/utils/cm/com/takeCmComCleanLineText.utils';
import { applyCmComTextReplacements } from 'shared/utils/cm/com/textReplacement';

export const takeComSlideLineTextComparison = (line: string, slide: CmBroadcastMonolineSlide) =>
  applyCmComTextReplacements(takeCmComCleanLineText(line), slide.ord.com.top.rp, {
    comw: slide.ord.com.wid,
    m: slide.ord.com.mod,
    scope: CmComTextReplacementScope.SimpleText,
    tail: null,
    ordw: slide.ord.wid,
  });

export const takeComSlideTextComparison = (slide: CmBroadcastMonolineSlide) =>
  takeComSlideLineTextComparison(takeCmBroadcastMonolineSlideRawLine(slide), slide);

export const takeComSlideComparisonText = (slide: CmBroadcastMonolineSlide, isTextTrigger: boolean) =>
  isTextTrigger ? takeComSlideTextComparison(slide) : takeCmBroadcastMonolineSlideUndecoratedText(slide);

export const takeComSlideMarkComparison = (
  mark: CmComSlideChangeMark,
  slide: CmBroadcastMonolineSlide,
  isTextTrigger: boolean,
) => (isTextTrigger ? takeComSlideLineTextComparison(mark.t, slide) : mark.x);

export const makeComSlideChangeMark = (slide: CmBroadcastMonolineSlide, editorId: UserId): CmComSlideChangeMark => ({
  t: takeCmBroadcastMonolineSlideRawLine(slide),
  x: takeCmBroadcastMonolineSlideUndecoratedText(slide),
  au: editorId,
});

export const overwriteComSlideChangeMark = (
  mark: CmComSlideChangeMark,
  slide: CmBroadcastMonolineSlide,
  editorId: UserId,
): CmComSlideChangeMark => ({
  ...mark,
  x: takeCmBroadcastMonolineSlideUndecoratedText(slide),
  au: editorId,
});
