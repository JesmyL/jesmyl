import { CmComNewlinerWordi } from 'shared/api';
import { takeAwkwardLineBreakIndexes } from 'shared/utils/cm/com/takeAwkwardLineBreakIndexes.utils';

export const hasAwkwardLineBreakPiece = (
  words: string[],
  currentSet: ReadonlySet<CmComNewlinerWordi>,
  smallWords: ReadonlySet<string>,
) => takeAwkwardLineBreakIndexes(words, currentSet, smallWords).size > 0;
