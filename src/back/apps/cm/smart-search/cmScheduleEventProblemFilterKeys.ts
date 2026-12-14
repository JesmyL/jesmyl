import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';

/** Пустой список выключает проверку комов события расписания целиком. */
export const cmScheduleEventProblemFilterKeys: BackLocaleKey[] = [
  BackLocaleKey.CmSmartSearchNoSecondTextSplit,
  BackLocaleKey.CmSmartSearchNoTextSplits,
  BackLocaleKey.CmSmartSearchIncorrectChords,
  BackLocaleKey.CmSmartSearchTooFewSlides,
  BackLocaleKey.CmSmartSearchImpreciseMarkTimes,
  BackLocaleKey.CmSmartSearchNoTrackTimemarks,
  BackLocaleKey.CmSmartSearchChordsMismatch,
  BackLocaleKey.CmSmartSearchIncorrectYoYe,
  BackLocaleKey.CmSmartSearchTextReplacements,
];
