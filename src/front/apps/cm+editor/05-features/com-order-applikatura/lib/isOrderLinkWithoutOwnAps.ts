import { CmComOrder } from 'shared/const/cm/order/Order';
import { checkIsNil } from 'shared/utils/checkIs';
import { isCmEditorComOrderApplikaturaLink } from './isOrderLink';
import { takeCmEditorComOrderApplikaturaOwnAps } from './takeOrderOwnAps';

export const isCmEditorComOrderApplikaturaLinkWithoutOwnAps = (ord: CmComOrder) =>
  isCmEditorComOrderApplikaturaLink(ord) && checkIsNil(takeCmEditorComOrderApplikaturaOwnAps(ord));
