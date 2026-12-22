import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';

export const cmSmartSearchErrorPriorityKeys: BackLocaleKey[] = [
  BackLocaleKey.CmSmartSearchIncorrectChords,
  BackLocaleKey.CmSmartSearchChordsMismatch,
  BackLocaleKey.CmSmartSearchIncorrectYoYe,
  BackLocaleKey.CmSmartSearchTextReplacements,
  BackLocaleKey.CmSmartSearchAwkwardLineBreaks,
  BackLocaleKey.CmSmartSearchTooFewSlides,
  BackLocaleKey.CmSmartSearchNoSecondTextSplit,
  BackLocaleKey.CmSmartSearchNoTextSplits,
  BackLocaleKey.CmSmartSearchImpreciseMarkTimes,
  BackLocaleKey.CmSmartSearchNoTrackTimemarks,
  BackLocaleKey.CmSmartSearchSlideChangeMarks,
];

export const cmSmartSearchFilterOrder: BackLocaleKey[] = [
  BackLocaleKey.CmSmartSearchAnyErrors,
  ...cmSmartSearchErrorPriorityKeys,
  BackLocaleKey.CmSmartSearchAnchorsAndAnchorPlus,
  BackLocaleKey.CmSmartSearchNoAudio,
  BackLocaleKey.CmSmartSearchHiddenBlocks,
];
