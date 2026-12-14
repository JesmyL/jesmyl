import type { CmComOrder } from 'shared/const/cm/order/Order';
import { checkIsNil } from 'shared/utils/checkIs';
import { isCmOrderApplikaturaLink } from './isOrderLink';
import { isCmOrderApplikaturaPositionsEqual } from './isPositionsEqual';
import { takeCmOrderApplikaturaForeignAps } from './takeForeignAps';
import { takeCmOrderApplikaturaOwnAps } from './takeOwnAps';

export const isCmOrderApplikaturaOwnApsIdenticalToForeign = (ord: CmComOrder) => {
  if (!isCmOrderApplikaturaLink(ord)) return false;

  const ownAps = takeCmOrderApplikaturaOwnAps(ord);

  if (checkIsNil(ownAps)) return false;

  return isCmOrderApplikaturaPositionsEqual(ownAps, takeCmOrderApplikaturaForeignAps(ord));
};
