import { useCheckUserAccessRightsInScope } from '#basis/lib/useCheckUserAccessRightsInScope';
import { QueryKey } from '#basis/model/QueryKey.model';
import { useIsTopUser } from '$index/shared/state';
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
  const checkAccess = useCheckUserAccessRightsInScope();
  const isTopUser = useIsTopUser();
  const isCanRead = isTopUser || checkAccess('cm', 'EVENT', 'R');
  const queryArgs =
    isCanRead && checkIsNotNil(schw) && checkIsNotNil(dayi) && checkIsNotNil(eventMi) ? { schw, dayi, eventMi } : null;

  return useQuery({
    queryKey: [QueryKey.CmMeetingEventComProblems, schw, dayi, eventMi, w],
    queryFn: queryArgs ? () => cmMeetingEventComProblemsClient.getSchEvComProblems(queryArgs) : skipToken,
    enabled: queryArgs != null,
    refetchOnMount: 'always',
  });
};
