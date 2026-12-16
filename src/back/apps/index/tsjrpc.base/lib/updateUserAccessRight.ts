import { backLocaleError } from 'back/locales/back';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { userDB } from 'back/drizzle.schema';
import { dbUpdate } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { switchCRUDAccesRightValue } from 'shared/utils/index/utils';
import { resetUserTiny, takeUserTiny } from '../../tinies/userTiny';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { makeFrontUserInfo } from './makeFrontUserInfo';
import { makeUserAccessRights } from './makeUserAccessRights';

export const indexTSJRPCBaseUpdateUserAccessRight = {
  updateUserAccessRight_1: async ({ login, rule, operation }, { auth }) => {
    await throwIfNoGeneralAllAccess(auth);
    if (rule === AccessRightRule.GeneralAll) throw backLocaleError(BackLocaleKey.AccessRightImmutable);

    const { rights: userRights } = (await takeUserTiny({ l: login })) ?? {};
    if (!userRights) return { value: {} };

    userRights[rule] = switchCRUDAccesRightValue(userRights[rule] ?? 0, operation);
    if (!userRights[rule]) delete userRights[rule];

    const m = Date.now();
    await dbUpdate(userDB, { rights: userRights, m }, eq(userDB.l, login));
    resetUserTiny({ l: login });

    indexServerTsjrpcShareMethods.refreshAccessRights_1(
      { rights: await makeUserAccessRights(login), mod: m },
      { login },
    );
    return { value: { [login]: await makeFrontUserInfo(await takeUserTiny({ l: login })) } };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
