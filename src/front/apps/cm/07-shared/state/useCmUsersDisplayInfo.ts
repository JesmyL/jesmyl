import { QueryKey } from '#basis/model/QueryKey.model';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { UserId, UserLogin } from 'shared/api';
import { UsersDisplayInfo, UsersDisplayInfoQuery } from 'shared/model/index/user.model';
import { cmUsersDisplayInfoClient } from './cmUsersDisplayInfo.client';

const takeUserInfoMaps = (rows: UsersDisplayInfo[]) => {
  const byId = new Map<UserId, UsersDisplayInfo>();
  const byLogin = new Map<UserLogin, UsersDisplayInfo>();

  for (const row of rows) {
    byId.set(row.id, row);
    byLogin.set(row.l, row);
  }

  return { byId, byLogin };
};

export const useCmUsersDisplayInfo = ({ userIds = [], logins = [] }: UsersDisplayInfoQuery) => {
  const sortedUserIds = useMemo(() => [...new Set(userIds)].sort((a, b) => a - b), [userIds]);
  const sortedLogins = useMemo(() => [...new Set(logins)].sort(), [logins]);

  const isEnabled = sortedUserIds.length > 0 || sortedLogins.length > 0;
  const { data } = useQuery({
    queryKey: [QueryKey.CmUsersDisplayInfo, sortedUserIds, sortedLogins],
    queryFn: isEnabled
      ? () =>
          cmUsersDisplayInfoClient.getCmUsersDisplayInfo({
            userIds: sortedUserIds.length > 0 ? sortedUserIds : undefined,
            logins: sortedLogins.length > 0 ? sortedLogins : undefined,
          })
      : skipToken,
    enabled: isEnabled,
  });

  return useMemo(() => takeUserInfoMaps(data ?? []), [data]);
};
