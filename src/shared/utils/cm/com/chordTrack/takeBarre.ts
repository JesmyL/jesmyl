import { highestBitIndex, lowestBitIndex } from './fingers';

export const takeBarre = (frets: number[], fretMasks: number[], minPressed: number, stringsCount: number) => {
  const minMask = fretMasks[minPressed] ?? 0;
  const barreLow = lowestBitIndex(minMask);
  const barreHigh = highestBitIndex(minMask, stringsCount);
  let isBarre = false;

  if (barreLow !== barreHigh && barreHigh - barreLow + 1 >= 4) {
    isBarre = true;

    for (let stringIndex = barreLow; stringIndex <= barreHigh; stringIndex++) {
      if (frets[stringIndex] <= 0) {
        isBarre = false;
        break;
      }
    }
  }

  return { isBarre, barreLow, barreHigh };
};
