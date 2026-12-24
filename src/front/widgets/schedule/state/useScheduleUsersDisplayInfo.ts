import { QueryKey } from '#basis/model/QueryKey.model';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { IScheduleWidget, UserId, UserLogin } from 'shared/api';
import { ScheduleUserDisplayInfo } from 'shared/model/index/user.model';
import { schUsersTsjrpcClient } from '../tsjrpc/tsjrpc.methods';

const takeUserInfoMaps = (rows: ScheduleUserDisplayInfo[]) => {
  const byId = new Map<UserId, ScheduleUserDisplayInfo>();
  const byLogin = new Map<UserLogin, ScheduleUserDisplayInfo>();

  for (const row of rows) {
    byId.set(row.id, row);
    byLogin.set(row.l, row);
  }

  return { byId, byLogin };
};

export const useScheduleUsersDisplayInfo = (schedule: IScheduleWidget | nil) => {
  const sortedUserIds = useMemo(() => {
    if (schedule == null) return [];
    return [...new Set(schedule.ctrl.users.map(user => user.id))].sort((a, b) => a - b);
  }, [schedule]);

  const isEnabled = schedule != null && sortedUserIds.length > 0;
  const { data } = useQuery({
    queryKey: [QueryKey.ScheduleUsersDisplayInfo, schedule?.w, sortedUserIds],
    queryFn: isEnabled ? () => schUsersTsjrpcClient.getScheduleUsersDisplayInfo({ userIds: sortedUserIds }) : skipToken,
    enabled: isEnabled,
  });

  return useMemo(() => takeUserInfoMaps(data ?? []), [data]);
};
