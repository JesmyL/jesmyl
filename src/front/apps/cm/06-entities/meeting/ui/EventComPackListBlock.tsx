import { CmComFaceList } from '$cm/ext';
import { IScheduleWidget, ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api';
import { useCmMeetingComwList } from '../lib/useCmMeetingComwList';
import { useCmMeetingEventComProblems } from '../lib/useCmMeetingEventComProblems';
import { CmMeetingControls } from './Controls';
import { CmMeetingEventComProblemTail } from './EventComProblemTail';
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
  const { data } = useCmMeetingEventComProblems({ schw: sch.w, dayi, eventMi, w: pack.w });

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

      <CmComFaceList
        list={pack.s}
        comDescription={
          data &&
          (com => (
            <CmMeetingEventComProblemTail
              com={com}
              problem={data[com.w]}
            />
          ))
        }
      />
      <CmMeetingEventModLabel mod={pack.w} />
    </>
  );
};
