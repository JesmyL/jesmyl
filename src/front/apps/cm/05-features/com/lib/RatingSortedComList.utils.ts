import { CmComWid } from 'shared/api';
import { CmComVisitsDict } from '../model/RatingSortedComList.model';

export const takeCmComVisitsDelta = (comw: CmComWid, visits: CmComVisitsDict, base: CmComVisitsDict) =>
  (visits[comw] ?? 0) - (base[comw] ?? 0);

export const takeCmComSortedComws = (comws: CmComWid[], visits: CmComVisitsDict, base: CmComVisitsDict) =>
  [...comws].sort((a, b) => {
    const aDelta = takeCmComVisitsDelta(a, visits, base);
    const bDelta = takeCmComVisitsDelta(b, visits, base);

    // Песни с прибавкой просмотров идут первыми по убыванию прибавки, остальные — ниже по убыванию общих просмотров.
    if (aDelta > 0 !== bDelta > 0) return aDelta > 0 ? -1 : 1;

    return aDelta > 0 ? bDelta - aDelta || (visits[b] ?? 0) - (visits[a] ?? 0) : (visits[b] ?? 0) - (visits[a] ?? 0);
  });
