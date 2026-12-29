import type { CmComNewlinerLineTextSetHolder } from 'shared/api';
import type { CmComOrder } from 'shared/const/cm/order/Order';
import type { CmBroadcastSlideLine } from 'shared/model/cm/broadcast';

type CmComNewlinerLineSets = ReturnType<CmComOrder['makeNewlinerSets']>;

export const takeCmComNewlinerLineSets = (
  com: { newlinerSetHolder: CmComNewlinerLineTextSetHolder },
  nameSpaceiVariants: number[],
  expandLines: CmBroadcastSlideLine[],
  originalExpandLines?: CmBroadcastSlideLine[] | nil,
) => {
  const holder = com.newlinerSetHolder;
  com.newlinerSetHolder = {};

  try {
    const originalLineByKey = new Map<string, CmBroadcastSlideLine>();
    const originalLineByTotalLinei = new Map<number, CmBroadcastSlideLine>();
    originalExpandLines?.forEach(originalLine => {
      const { ord, linei, repeati, totalLinei } = originalLine;
      originalLineByKey.set(`${ord.wid}:${linei}:${repeati}`, originalLine);
      originalLineByTotalLinei.set(totalLinei, originalLine);
    });

    const lineSets = new Map<CmBroadcastSlideLine, CmComNewlinerLineSets>();

    expandLines.forEach(expandLine => {
      if (expandLine.ord.isChBlock()) return;

      const { ord, linei, repeati } = expandLine;

      lineSets.set(
        expandLine,
        ord.makeNewlinerSets(
          nameSpaceiVariants,
          expandLine.line,
          linei,
          repeati,
          originalLineByKey.get(`${ord.wid}:${linei}:${repeati}`) ??
            originalLineByTotalLinei.get(expandLine.totalLinei),
        ),
      );
    });

    return lineSets;
  } finally {
    com.newlinerSetHolder = holder;
  }
};
