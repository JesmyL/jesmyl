import { IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { isCmOrderApplikaturaOwnApsIdenticalToForeign } from 'shared/utils/cm/com/applikatura';

export const hasIdenticalLinkApplikatura = (comRow: IExportableCom) => {
  try {
    const ords = new CmCom(comRow, null, null, Bool.False).setOrders() ?? [];

    return ords.some(isCmOrderApplikaturaOwnApsIdenticalToForeign);
  } catch (_error) {
    return false;
  }
};
