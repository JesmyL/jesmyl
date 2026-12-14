import { sendSchedulePush } from 'back/apps/index/schedules/app-inform/web-push';
import { UserId } from 'back/drizzle/schema/user';
import { translateBackTexts } from 'back/locales/back';
import { IScheduleWidget } from 'shared/api';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api/complect/schedule-widget';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';

export const sendCmSchEvComProblemPush = (
  userId: UserId,
  sch: IScheduleWidget,
  dayi: ScheduleWidgetDayi,
  eventMi: ScheduleWidgetDayEventMi,
  count: number,
) =>
  sendSchedulePush([userId], langi => {
    const text = translateBackTexts(langi, BackLocaleKey.CmSchEvSmartSearchProblems, {
      s: `"${sch.title ?? '??'}"`,
      n: count,
    });

    return { title: text, body: text, url: `/cm/li/events?schw=${sch.w}&dayi=${dayi}&eventMi=${eventMi}` };
  });
