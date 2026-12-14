import { CmComWid, IScheduleWidget, IScheduleWidgetDayEvent, ScheduleWidgetDayi } from 'shared/api';
import { CmMeetingEventComList } from './EventComList';
import { CmMeetingEventModLabel } from './ModLabel';

export const CmMeetingOnlyEventContent = ({
  sch,
  dayi,
  firstEvent,
  eventPack,
}: {
  sch: IScheduleWidget;
  dayi: ScheduleWidgetDayi;
  firstEvent: IScheduleWidgetDayEvent;
  eventPack: { s: CmComWid[]; w: number };
}) => {
  return (
    <>
      <CmMeetingEventComList
        comws={eventPack.s}
        w={eventPack.w}
        schw={sch.w}
        dayi={dayi}
        eventMi={firstEvent.mi}
      />
      <CmMeetingEventModLabel mod={eventPack.w} />
    </>
  );
};
