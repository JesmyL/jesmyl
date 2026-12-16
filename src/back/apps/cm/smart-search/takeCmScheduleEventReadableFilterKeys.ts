import { makeUserAccessRights } from 'back/apps/index/tsjrpc.base/lib/makeUserAccessRights';
import { SokiAuthLogin } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkUserAccessRight, CRUDOperation } from 'shared/utils/index/utils';
import { cmScheduleEventProblemFilterKeys } from './cmScheduleEventProblemFilterKeys';
import { cmSmartSearchFilterDict } from './cmSmartSearchFilterDict';
import { takeCmSmartSearchFilterScope } from './takeCmSmartSearchFilterScope';

export const takeCmScheduleEventReadableFilterKeys = async (login: SokiAuthLogin | nil): Promise<BackLocaleKey[]> => {
  const rights = await makeUserAccessRights(login);

  return cmScheduleEventProblemFilterKeys.filter(key => {
    const entry = cmSmartSearchFilterDict[key];
    if (entry == null) return false;

    return checkUserAccessRight(null, rights, takeCmSmartSearchFilterScope(entry), CRUDOperation.R);
  });
};
