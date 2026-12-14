import type { CmComOrder } from 'shared/const/cm/order/Order';

export const isCmOrderApplikaturaLink = (ord: CmComOrder) =>
  !!(ord.me.isAnchor || ord.me.isAnchorInherit || ord.me.isAnchorInheritPlus);
