import type { CmBroadcastSlideLine } from 'shared/model/cm/broadcast';

export const groupCmExpandLines = (expandLines: CmBroadcastSlideLine[]) => {
  let prevOrd: CmBroadcastSlideLine['ord'] | null = null;
  let prevTotalLinei = -1;
  const groups: CmBroadcastSlideLine[][] = [];

  expandLines.forEach(slide => {
    if ((slide.ord !== prevOrd || slide.totalLinei < prevTotalLinei) && !slide.ord.isAnyInherited) groups.push([]);
    groups.at(-1)?.push(slide);

    prevOrd = slide.ord;
    prevTotalLinei = slide.totalLinei;
  });

  return groups;
};
