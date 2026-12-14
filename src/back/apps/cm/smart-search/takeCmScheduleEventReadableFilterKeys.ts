import { makeUserAccessRights } from 'back/apps/index/tsjrpc.base/lib/makeUserAccessRights';
import { SokiAuthLogin } from 'shared/api';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkUserScopeAccessRight } from 'shared/utils/index/utils';
import { cmScheduleEventProblemFilterKeys } from './cmScheduleEventProblemFilterKeys';
import { cmSmartSearchFilterDict } from './cmSmartSearchFilterDict';
import { takeCmSmartSearchFilterScope } from './takeCmSmartSearchFilterScope';

export const takeCmScheduleEventReadableFilterKeys = async (login: SokiAuthLogin | nil): Promise<BackLocaleKey[]> => {
  const rights = await makeUserAccessRights(login);

  return cmScheduleEventProblemFilterKeys.filter(key => {
    const entry = cmSmartSearchFilterDict[key];
    return (
      entry != null && checkUserScopeAccessRight(undefined, rights, 'cm', takeCmSmartSearchFilterScope(entry), 'R')
    );
  });
};
