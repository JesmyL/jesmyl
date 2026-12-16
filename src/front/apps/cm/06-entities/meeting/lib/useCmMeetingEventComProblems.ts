import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { QueryKey } from '#basis/model/QueryKey.model';
import { skipToken, useQuery } from '@tanstack/react-query';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi, ScheduleWidgetWid } from 'shared/api';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { cmMeetingEventComProblemsClient } from './cmMeetingEventComProblems.client';

interface Props {
  schw: ScheduleWidgetWid | und;
  dayi: ScheduleWidgetDayi | und;
  eventMi: ScheduleWidgetDayEventMi | und;
  w: number;
}

export const useCmMeetingEventComProblems = ({ schw, dayi, eventMi, w }: Props) => {
  const checkAccess = useCheckUserAccessRights();
  const isCanRead = checkAccess(AccessRightRule.GeneralAll) || checkAccess(AccessRightRule.CmEvents, CRUDOperation.R);
  const queryArgs =
    isCanRead && checkIsNotNil(schw) && checkIsNotNil(dayi) && checkIsNotNil(eventMi) ? { schw, dayi, eventMi } : null;

  return useQuery({
    queryKey: [QueryKey.CmMeetingEventComProblems, schw, dayi, eventMi, w],
    queryFn: queryArgs ? () => cmMeetingEventComProblemsClient.getSchEvComProblems(queryArgs) : skipToken,
    enabled: queryArgs != null,
    refetchOnMount: 'always',
  });
};
