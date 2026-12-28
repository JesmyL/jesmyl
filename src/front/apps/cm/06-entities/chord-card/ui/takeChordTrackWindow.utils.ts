import type { ChordTrack } from 'shared/api';

export const takeCmChordCardTrackWindow = (track: ChordTrack): { startCol: number; endCol: number } => {
  const [base, ...columns] = track;
  const baseLad = +`${base}`.split('.')[0];

  let firstCol = 0;
  let lastCol = 0;

  columns.forEach((trace, index) => {
    if (!trace || (trace > 0 && trace < 1)) return;

    const col = index + 1;
    if (!firstCol) firstCol = col;
    lastCol = col;
  });

  if (!firstCol) return { startCol: 1, endCol: 3 };

  // Одинокая занятая колонка центрируется соседними ладами слева и справа, но левее первого лада ничего не добавляется.
  if (firstCol === lastCol) {
    const usedFret = baseLad + firstCol;
    const startFret = Math.max(1, usedFret - 1);

    return { startCol: startFret - baseLad, endCol: usedFret + 1 - baseLad };
  }

  return { startCol: firstCol, endCol: Math.max(lastCol, firstCol + 2) };
};
