import { CmComNewlinerWordi } from 'shared/api';
import { takeAwkwardLineBreakIndexes } from 'shared/utils/cm/com/takeAwkwardLineBreakIndexes.utils';

export const takeCmEditorComTabBroadcastNlSmallWordIndexes = (
  words: string[],
  currentSet: ReadonlySet<CmComNewlinerWordi>,
  smallWords: ReadonlySet<string>,
) =>
  takeAwkwardLineBreakIndexes(
    words.filter(word => word !== '#'),
    currentSet,
    smallWords,
  );
