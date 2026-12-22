import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { CmEditorComTab } from 'shared/model/cm/cm-editor-com-tab.enum';
import { CmSmartSearchFilterDict } from './cmSmartSearchFilter.model';
import { makeCmSmartSearchFilterAction } from './makeCmSmartSearchFilterAction.utils';
import { takeAnchorsAndAnchorPlusComws } from './takeAnchorsAndAnchorPlusComws';
import { takeAnyErrorsComws } from './takeAnyErrorsComws';
import { takeAwkwardLineBreaksComws } from './takeAwkwardLineBreaksComws';
import { takeChordsMismatchComws } from './takeChordsMismatchComws';
import { takeHiddenBlocksComws } from './takeHiddenBlocksComws';
import { takeImpreciseMarkTimesComws } from './takeImpreciseMarkTimesComws';
import { takeIncorrectChordsComws } from './takeIncorrectChordsComws';
import { takeIncorrectYoYeComws } from './takeIncorrectYoYeComws';
import { takeNoAudioComws } from './takeNoAudioComws';
import { takeNoTrackTimemarksComws } from './takeNoTrackTimemarksComws';
import { takeSlideChangeMarksComws } from './takeSlideChangeMarksComws';
import { takeTextReplacementComws } from './takeTextReplacementComws';
import { takeTextSplitComws } from './takeTextSplitComws';
import { takeTooFewSlidesComws } from './takeTooFewSlidesComws';

export const cmSmartSearchFilterDict: CmSmartSearchFilterDict = {
  [BackLocaleKey.CmSmartSearchAnyErrors]: {
    action: (visitInfo, login) => takeAnyErrorsComws(visitInfo, login),
  },

  [BackLocaleKey.CmSmartSearchNoSecondTextSplit]: {
    action: makeCmSmartSearchFilterAction(() => takeTextSplitComws(true)),
    tab: CmEditorComTab.Tr,
  },

  [BackLocaleKey.CmSmartSearchNoTextSplits]: {
    action: makeCmSmartSearchFilterAction(() => takeTextSplitComws(false)),
    tab: CmEditorComTab.Tr,
  },

  [BackLocaleKey.CmSmartSearchIncorrectChords]: {
    action: makeCmSmartSearchFilterAction(takeIncorrectChordsComws),
    tab: CmEditorComTab.Ch,
  },

  [BackLocaleKey.CmSmartSearchTooFewSlides]: {
    action: takeTooFewSlidesComws,
    tab: CmEditorComTab.Points,
  },

  [BackLocaleKey.CmSmartSearchImpreciseMarkTimes]: {
    action: makeCmSmartSearchFilterAction(takeImpreciseMarkTimesComws),
    tab: CmEditorComTab.Points,
  },

  [BackLocaleKey.CmSmartSearchAnchorsAndAnchorPlus]: {
    action: makeCmSmartSearchFilterAction(takeAnchorsAndAnchorPlusComws),
    tab: CmEditorComTab.Ord,
  },

  [BackLocaleKey.CmSmartSearchNoAudio]: {
    action: makeCmSmartSearchFilterAction(takeNoAudioComws),
    tab: CmEditorComTab.Audio,
  },

  [BackLocaleKey.CmSmartSearchNoTrackTimemarks]: {
    action: makeCmSmartSearchFilterAction(takeNoTrackTimemarksComws),
    tab: CmEditorComTab.Points,
  },

  [BackLocaleKey.CmSmartSearchChordsMismatch]: {
    action: makeCmSmartSearchFilterAction(takeChordsMismatchComws),
    tab: CmEditorComTab.Aps,
  },

  [BackLocaleKey.CmSmartSearchIncorrectYoYe]: {
    action: makeCmSmartSearchFilterAction(takeIncorrectYoYeComws),
    tab: CmEditorComTab.Txt,
  },

  [BackLocaleKey.CmSmartSearchTextReplacements]: {
    action: takeTextReplacementComws,
    tab: CmEditorComTab.Rp,
  },

  [BackLocaleKey.CmSmartSearchHiddenBlocks]: {
    action: makeCmSmartSearchFilterAction(takeHiddenBlocksComws),
    tab: CmEditorComTab.Ord,
  },

  [BackLocaleKey.CmSmartSearchAwkwardLineBreaks]: {
    action: takeAwkwardLineBreaksComws,
    tab: CmEditorComTab.Tr,
  },

  [BackLocaleKey.CmSmartSearchSlideChangeMarks]: {
    action: makeCmSmartSearchFilterAction(takeSlideChangeMarksComws),
    tab: CmEditorComTab.Tr,
  },

};
