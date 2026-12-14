import { CmComOrder } from 'shared/const/cm/order/Order';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { CmEditorComOrderApplikaturaButtonState } from '../model/ComOrderApplikatura.model';
import { isCmEditorComOrderApplikaturaChordBlock } from './isOrderChordBlock';
import { isCmEditorComOrderApplikaturaLink } from './isOrderLink';
import { takeCmEditorComOrderApplikaturaOwnAps } from './takeOrderOwnAps';

export const takeCmEditorComOrderApplikaturaState = (ord: CmComOrder): CmEditorComOrderApplikaturaButtonState => {
  if (!isCmEditorComOrderApplikaturaLink(ord)) return CmEditorComOrderApplikaturaButtonState.Hidden;

  const ownAps = takeCmEditorComOrderApplikaturaOwnAps(ord);

  if (checkIsNotNil(ownAps)) return CmEditorComOrderApplikaturaButtonState.Cancel;

  return isCmEditorComOrderApplikaturaChordBlock(ord)
    ? CmEditorComOrderApplikaturaButtonState.Hidden
    : CmEditorComOrderApplikaturaButtonState.Unlink;
};
