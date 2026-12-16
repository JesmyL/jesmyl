import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { db } from 'back/drizzle/drizzle.db';
import { userDB, userRoleDB } from 'back/drizzle.schema';
import { jsonParseSecure } from 'back/json-secure';
import { UserLogin } from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { UserAccessRole, UserAccessRoleInfo } from 'shared/model/index/access-rights';
import { UserInfoDictRow } from 'shared/model/index/user.model';
import { takeAccessRightTitles } from '../../accessRightTitles';
import { makeFrontUserInfo } from './makeFrontUserInfo';

export const indexTSJRPCBaseAccessRightDicts = {
  getAccessRightTitles_1: async (_, { visitInfo }) => ({ value: takeAccessRightTitles(visitInfo?.langi) }),
  getUserInfoDict_1: async (_, { auth }) => {
    await throwIfNoGeneralAllAccess(auth);
    const userInfoDict: PRecord<UserLogin, UserInfoDictRow> = {};

    for (const it of await db.select().from(userDB)) {
      userInfoDict[it.l] = {
        ...(await makeFrontUserInfo({ ...it, uauth: jsonParseSecure(it.auth) })),
        r: it.r,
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
