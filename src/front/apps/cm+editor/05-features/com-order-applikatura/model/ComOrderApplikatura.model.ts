import { CmComWid } from 'shared/api';
import { CmComOrder } from 'shared/const/cm/order/Order';

export const enum CmEditorComOrderApplikaturaButtonState {
  Hidden = 0,
  Unlink,
  Cancel,
}

export type CmEditorComOrderApplikaturaButtonProps = {
  comw: CmComWid;
  ord: CmComOrder;
};
