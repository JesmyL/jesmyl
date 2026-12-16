import { backLocaleError } from 'back/locales/back';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { userDB, userRoleDB } from 'back/drizzle.schema';
import { db, dbUpdate } from 'back/drizzle/drizzle.db';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { eq } from 'drizzle-orm';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { switchCRUDAccesRightValue } from 'shared/utils/index/utils';
import { resetUserRoleTiny, takeUserRoleTiny } from '../../tinies/userRoleTiny';
import { broadcastRoleAccessRights } from './broadcastRoleAccessRights';

export const indexTSJRPCBaseUpdateRoleAccessRight = {
  updateRoleAccessRight_1: async ({ operation, rule, role }, { auth: userAuth }) => {
    if (rule === AccessRightRule.GeneralAll) throw backLocaleError(BackLocaleKey.AccessRightImmutable);

    const auth = takeLogginedAuthOrThrow(userAuth);
    await throwIfNoGeneralAllAccess(auth);

    const roleRights = await takeUserRoleTiny({ n: role });
    if (!roleRights) throw backLocaleError(BackLocaleKey.RoleNotFound);

    roleRights.r ??= {};
    const mod = Date.now();
    roleRights.r[rule] = switchCRUDAccesRightValue(roleRights.r[rule] ?? 0, operation);
    if (!roleRights.r[rule]) delete roleRights.r[rule];

    const usersWithRoleSet = new Set(
      (await db.select({ l: userDB.l }).from(userDB).where(eq(userDB.r, role))).map(it => it.l),
    );
    broadcastRoleAccessRights(usersWithRoleSet, mod);

    await dbUpdate(userRoleDB, { r: roleRights.r ?? null }, eq(userRoleDB.n, role));
    resetUserRoleTiny({ n: role });

    return { value: { [role]: await takeUserRoleTiny({ n: role }) } };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
