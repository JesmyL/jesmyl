import { CmComNewlinerWordi } from 'shared/api';
import { normalizeCmNlSmallWord } from './nlSmallWords.utils';

export const takeAwkwardLineBreakIndexes = (
  words: readonly string[],
  currentSet: ReadonlySet<CmComNewlinerWordi>,
  smallWords: ReadonlySet<string>,
) => {
  const indexes = new Set<number>();
  let prevWordi = 0;

  for (const marker of currentSet) {
    const wordi = Math.abs(marker) - 1;
    if (!wordi) continue;

    const piece = words.slice(prevWordi, wordi);
    prevWordi = wordi;

    if (wordi >= words.length) continue;

    const pieceWords = piece.filter(Boolean);
    if (pieceWords.length < 2) continue;

    const normalized = normalizeCmNlSmallWord(pieceWords.at(-1) ?? '');
    if (normalized && smallWords.has(normalized)) indexes.add(wordi - 1);
  }

  return indexes;
};
