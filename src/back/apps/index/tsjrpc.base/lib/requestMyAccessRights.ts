import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { makeUserAccessRights } from './makeUserAccessRights';

export const indexTSJRPCBaseRequestMyAccessRights = {
  requestMyAccessRights: async (_, { auth, client }) => {
    const login = auth?.login;
    if (!client || !login) return;

    const mod = Date.now();
    indexServerTsjrpcShareMethods.refreshAccessRights_1({ rights: await makeUserAccessRights(login), mod }, client);
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;
