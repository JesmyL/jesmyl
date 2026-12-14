import { IScheduleWidget, ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api';
import { useCmMeetingComwList } from '../lib/useCmMeetingComwList';
import { CmMeetingControls } from './Controls';
import { CmMeetingEventComList } from './EventComList';
import { CmMeetingEventModLabel } from './ModLabel';

export const CmMeetingEventComPackListBlock = ({
  eventMi,
  sch,
  dayi,
}: {
  eventMi: ScheduleWidgetDayEventMi;
  sch: IScheduleWidget;
  dayi: ScheduleWidgetDayi;
}) => {
  const pack = useCmMeetingComwList({ schw: sch.w, dayi, eventMi });

  return (
    <>
      <div className="flex flex-end">
        <CmMeetingControls
          comws={pack.s}
          dayi={dayi}
          eventMi={eventMi}
          sch={sch}
        />
      </div>

      <CmMeetingEventComList
        comws={pack.s}
        w={pack.w}
        schw={sch.w}
        dayi={dayi}
        eventMi={eventMi}
      />
      <CmMeetingEventModLabel mod={pack.w} />
    </>
  );
};
