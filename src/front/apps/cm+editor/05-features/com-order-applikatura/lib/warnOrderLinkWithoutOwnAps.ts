import { translateEditorBase } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { toast } from 'sonner';
import type { CmComOrder } from 'shared/const/cm/order/Order';
import { isCmEditorComOrderApplikaturaLinkWithoutOwnAps } from './isOrderLinkWithoutOwnAps';

export const makeCmEditorComOrderApplikaturaLinkWithoutOwnApsToast = (ord: CmComOrder) => {
  if (!isCmEditorComOrderApplikaturaLinkWithoutOwnAps(ord)) return false;

  toast(translateEditorBase(EditorLocaleKey.CmEditorLinkNoOwnApplikatura), makeToastKOMoodConfig());

  return true;
};
