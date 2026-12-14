import type { CmComOrder } from 'shared/const/cm/order/Order';
import { checkIsNil } from 'shared/utils/checkIs';

export const takeCmOrderApplikaturaOwnAps = (ord: CmComOrder): (number[] | nil)[] | nil => {
  if (ord.me.isAnchorInherit || ord.me.isAnchorInheritPlus) {
    const inhi = ord.me.anchorInheritIndex;

    return checkIsNil(inhi) ? null : (ord.me.leadOrd?.me.source?.top._p?.[inhi] ?? null);
  }

  return ord.me.isAnchor ? (ord.me.source?.top.p ?? null) : null;
};
