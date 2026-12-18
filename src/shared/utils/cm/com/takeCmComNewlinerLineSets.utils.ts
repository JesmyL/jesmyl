import type { CmComLineText, CmComLinei, CmComNewlinerLineTextSetHolder } from 'shared/api';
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
    const originalLineByTotalLinei = new Map<CmComLinei, CmComLineText>();
    originalExpandLines?.forEach(({ totalLinei, line }) => {
      originalLineByTotalLinei.set(totalLinei, line);
    });

    const lineSets = new Map<CmBroadcastSlideLine, CmComNewlinerLineSets>();

    expandLines.forEach(expandLine => {
      if (expandLine.ord.isChBlock()) return;

      lineSets.set(
        expandLine,
        expandLine.ord.makeNewlinerSets(
          nameSpaceiVariants,
          expandLine.line,
          expandLine.linei,
          expandLine.repeati,
          originalLineByTotalLinei.get(expandLine.totalLinei),
        ),
      );
    });

    return lineSets;
  } finally {
    com.newlinerSetHolder = holder;
  }
};
