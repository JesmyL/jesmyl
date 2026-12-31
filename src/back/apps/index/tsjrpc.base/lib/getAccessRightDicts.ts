import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { checkAuthUserAccessRight } from 'back/complect/userAccessRights.utils';
import { db } from 'back/drizzle/drizzle.db';
import { userDB, userRoleDB } from 'back/drizzle.schema';
import { jsonParseSecure } from 'back/json-secure';
import { UserAuth, UserLogin } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { UserAccessRole, UserAccessRoleInfo } from 'shared/model/index/access-rights';
import { UserInfoDictRow } from 'shared/model/index/user.model';
import { CRUDOperation } from 'shared/utils/index/utils';
import { takeAccessRightTitles } from '../../accessRightTitles';
import { makeUserAccessRightsByRole } from './makeUserAccessRights';

export const indexTSJRPCBaseAccessRightDicts = {
  getAccessRightTitles_1: async (_, { visitInfo }) => ({ value: takeAccessRightTitles(visitInfo?.langi) }),
  getUserInfoDict_1: async (_, { auth }) => {
    if (!(await checkAuthUserAccessRight(auth, AccessRightRule.GeneralAll, CRUDOperation.R))) return { value: {} };
    const userInfoDict: PRecord<UserLogin, UserInfoDictRow> = {};

    for (const it of await db.select().from(userDB)) {
      const uauth = jsonParseSecure<UserAuth>(it.auth);

      userInfoDict[it.l] = {
        id: it.id,
        l: it.l,
        ls: it.ls,
        rights: await makeUserAccessRightsByRole(it.r, it.rights),
        r: it.r,
        ...(it.isSchEvProblemPush === true && { isSchEvProblemPush: it.isSchEvProblemPush }),
        uauth: {
          login: uauth.login,
          fio: uauth.fio,
          nick: uauth.nick,
          email: uauth.email,
          tgId: uauth.tgId,
        },
      };
    }

    return { value: userInfoDict };
  },
  getRoleUnfoDict_1: async (_, { auth }) => {
    await throwIfNoGeneralAllAccess(auth);
    const roleInfoDict: PRecord<UserAccessRole, UserAccessRoleInfo> = {};

    (await db.select().from(userRoleDB)).forEach(it => (roleInfoDict[it.n] = it));
    return { value: roleInfoDict };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
