import { backLocaleError } from 'back/locales/back';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { userRoleDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { takeUserRoleTiny } from '../../tinies/userRoleTiny';

export const indexTSJRPCBaseAddNewAccessRole = {
  addNewAccessRole_1: async ({ role }, { auth }) => {
    await throwIfNoGeneralAllAccess(auth);
    const [existing] = await db.select({ id: userRoleDB.id }).from(userRoleDB).where(eq(userRoleDB.n, role)).limit(1);
    if (existing) throw backLocaleError(BackLocaleKey.RoleAlreadyExists);

    await db.insert(userRoleDB).values({ n: role });
    return { value: { [role]: await takeUserRoleTiny({ n: role }) } };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
