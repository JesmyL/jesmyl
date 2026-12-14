import type { CmComOrder } from 'shared/const/cm/order/Order';

export const isCmOrderChordBlock = (ord: CmComOrder) => ord.texti == null;
