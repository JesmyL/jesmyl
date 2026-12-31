import { CmComFaceList } from '$cm/ext';
import { CmComWid, ScheduleWidgetDayEventMi, ScheduleWidgetDayi, ScheduleWidgetWid } from 'shared/api';
import { useCmMeetingEventComProblems } from '../lib/useCmMeetingEventComProblems';
import { CmMeetingEventComProblemTail } from './EventComProblemTail';

export const CmMeetingEventComList = ({
  comws,
  w,
  schw,
  dayi,
  eventMi,
}: {
  comws: CmComWid[];
  w: number;
  schw: ScheduleWidgetWid;
  dayi: ScheduleWidgetDayi;
  eventMi: ScheduleWidgetDayEventMi;
}) => {
  const { data } = useCmMeetingEventComProblems({ schw, dayi, eventMi, w });

  return (
    <CmComFaceList
      list={comws}
      comSubtitle={
        data &&
        (com => {
          const problem = data[com.w];
          return problem && <span className="text-xKO">{problem.titles.join(', ')}</span>;
        })
      }
      comAction={
        data &&
        (com => (
          <CmMeetingEventComProblemTail
            comw={com.w}
            problem={data[com.w]}
          />
        ))
      }
    />
  );
};
