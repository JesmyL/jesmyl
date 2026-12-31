import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoGeneralAllAccess } from 'back/complect/throwIfNoUserAccessRight';
import { dbUpdate } from 'back/drizzle/drizzle.db';
import { userDB } from 'back/drizzle.schema';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { eq } from 'drizzle-orm';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { resetUserTiny, takeUserTiny } from '../../tinies/userTiny';
import { makeFrontUserInfo } from './makeFrontUserInfo';

export const indexTSJRPCBaseUpdateUserSchEvProblemPush = {
  updateUserSchEvProblemPush: async ({ login, value }, { auth }) => {
    const logginedAuth = takeLogginedAuthOrThrow(auth);
    await throwIfNoGeneralAllAccess(logginedAuth);

    await dbUpdate(userDB, { isSchEvProblemPush: value === true, m: Date.now() }, eq(userDB.l, login));
    resetUserTiny({ l: login });

    return { value: { [login]: await makeFrontUserInfo(await takeUserTiny({ l: login })) } };
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
