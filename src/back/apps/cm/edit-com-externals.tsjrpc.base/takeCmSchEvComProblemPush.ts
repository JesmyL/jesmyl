import { takeDashReportRecipients } from 'back/apps/index/file-stores';
import { CmComWid, IScheduleWidget } from 'shared/api';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api/complect/schedule-widget';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { objectKeys } from 'shared/utils/object.utils';
import { takeCmScheduleEventReadableFilterKeys } from '../smart-search/takeCmScheduleEventReadableFilterKeys';
import { sendCmSchEvComProblemPush } from './sendCmSchEvComProblemPush';
import { takeUsersByEmail } from './takeUsersByEmail';

export const takeCmSchEvComProblemPush = async (args: {
  sch: IScheduleWidget;
  dayi: ScheduleWidgetDayi;
  eventMi: ScheduleWidgetDayEventMi;
  comws: CmComWid[];
  problemFilterDict: PRecord<CmComWid, BackLocaleKey[]>;
  prevProblemComws: CmComWid[] | nil;
}) => {
  const { sch, dayi, eventMi, comws, problemFilterDict, prevProblemComws } = args;
  const currentProblemComws = comws.filter(comw => problemFilterDict[comw]);
  if (!currentProblemComws.length) return;

  const prevProblemSet = new Set(prevProblemComws ?? []);
  if (!currentProblemComws.some(comw => !prevProblemSet.has(comw))) return;

  const emails = objectKeys(takeDashReportRecipients());
  if (!emails.length) return;

  const userByEmail = await takeUsersByEmail();

  await Promise.allSettled(
    emails.map(async email => {
      const user = userByEmail.get(email.trim().toLowerCase());
      if (!user) return;

      const readableKeys = new Set(await takeCmScheduleEventReadableFilterKeys(user.l));
      if (!readableKeys.size) return;

      const count = currentProblemComws.filter(comw =>
        problemFilterDict[comw]?.some(key => readableKeys.has(key)),
      ).length;
      if (!count) return;

      await sendCmSchEvComProblemPush(user.id, sch, dayi, eventMi, count);
    }),
  );
};
