import { backLocaleError } from 'back/locales/back';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { userDB } from 'back/drizzle.schema';
import { dbUpdate } from 'back/drizzle/drizzle.db';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { eq } from 'drizzle-orm';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { resetUserTiny, takeUserTiny } from '../../tinies/userTiny';
import { takeUserRoleTiny } from '../../tinies/userRoleTiny';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { makeFrontUserInfo } from './makeFrontUserInfo';
import { makeUserAccessRights } from './makeUserAccessRights';

export const indexTSJRPCBaseUpdateUserAccessRole = {
  updateUserAccessRole_1: async ({ login, role }, { auth: userAuth }) => {
    const auth = takeLogginedAuthOrThrow(userAuth);
    if (auth.login === login) throw backLocaleError(BackLocaleKey.RoleSelfChangeForbidden);

    await throwIfNoGeneralAllAccess(auth);

    const mod = Date.now();
    const where = eq(userDB.l, login);

    if (role) {
      const roleInfo = await takeUserRoleTiny({ n: role });
      if (!roleInfo) throw backLocaleError(BackLocaleKey.RoleNotFound);
      await dbUpdate(userDB, { r: role, m: mod }, where);
    } else await dbUpdate(userDB, { r: null, m: mod }, where);

    resetUserTiny({ l: login });
    indexServerTsjrpcShareMethods.refreshAccessRights_1({ rights: await makeUserAccessRights(login), mod }, { login });
    return { value: { [login]: await makeFrontUserInfo(await takeUserTiny({ l: login })) } };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
