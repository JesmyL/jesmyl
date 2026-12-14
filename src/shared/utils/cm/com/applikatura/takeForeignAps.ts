import type { CmComOrder } from 'shared/const/cm/order/Order';

export const takeCmOrderApplikaturaForeignAps = (ord: CmComOrder): (number[] | nil)[] | nil => {
  if (ord.me.isAnchor) return ord.me.targetOrd?.positions ?? null;

  if (ord.me.isAnchorInherit || ord.me.isAnchorInheritPlus)
    return ord.me.watchOrd?.positions ?? ord.me.source?.top.p ?? ord.me.targetOrd?.positions ?? null;

  return null;
};
