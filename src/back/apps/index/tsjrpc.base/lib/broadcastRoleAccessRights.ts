import { UserLogin } from 'shared/api';
import { iife } from 'shared/utils';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { makeUserAccessRights } from './makeUserAccessRights';

export const broadcastRoleAccessRights = (usersWithRoleSet: Set<UserLogin>, mod: number) =>
  indexServerTsjrpcShareMethods.refreshAccessRights_1({ rights: {}, mod: 0 }, (_, auth, client) => {
    if (auth?.login && usersWithRoleSet.has(auth.login)) {
      iife(async () => {
        indexServerTsjrpcShareMethods.refreshAccessRights_1(
          { rights: await makeUserAccessRights(auth.login), mod },
          client,
        );
      });
    }

    return false;
  });
