import { UserAccessRole } from 'shared/model/index/access-rights';
import { objectKeys } from 'shared/utils/object.utils';
import { SokiAuthLogin } from 'shared/api';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';
import { accessRightRuleLocaleKeys } from '../../accessRightTitles/accessRightRuleLocaleKeys';
import { takeUserRoleTiny } from '../../tinies/userRoleTiny';
import { takeUserTiny } from '../../tinies/userTiny';

const takeAllAccessRightRules = (): AccessRightRule[] => objectKeys(accessRightRuleLocaleKeys).map(key => Number(key));

export const makeUserAccessRightsByRole = async (
  userRole: UserAccessRole | nil,
  userRights: UserAccessRightRules | nil,
): Promise<UserAccessRightRules> => {
  if (userRole === 'TOP') return { [AccessRightRule.GeneralAll]: 15 };
  if (!userRights) return {};
  if (!userRole) return userRights;

  const { r: roleRules } = (await takeUserRoleTiny({ n: userRole })) ?? {};
  const result: UserAccessRightRules = { ...roleRules };

  for (const rule of takeAllAccessRightRules()) {
    if (rule === AccessRightRule.GeneralAll) continue;

    const mask = userRights[rule];
    if (mask != null) result[rule] = mask;
  }

  return result;
};

export const makeUserAccessRights = async (login: SokiAuthLogin | nil): Promise<UserAccessRightRules> => {
  if (!login) return {};

  const userInfo = await takeUserTiny({ l: login }, false);
  if (!userInfo) return {};

  return makeUserAccessRightsByRole(userInfo.r, userInfo.rights);
};
