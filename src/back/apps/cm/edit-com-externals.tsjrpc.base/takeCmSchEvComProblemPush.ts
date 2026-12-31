import { db } from 'back/drizzle/drizzle.db';
import { userDB } from 'back/drizzle.schema';
import { eq } from 'drizzle-orm';
import { CmComWid, IScheduleWidget } from 'shared/api';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api/complect/schedule-widget';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { takeCmScheduleEventReadableFilterKeys } from '../smart-search/takeCmScheduleEventReadableFilterKeys';
import { sendCmSchEvComProblemPush } from './sendCmSchEvComProblemPush';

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

  const users = await db.select({ id: userDB.id, l: userDB.l }).from(userDB).where(eq(userDB.isSchEvProblemPush, true));
  if (!users.length) return;

  await Promise.allSettled(
    users.map(async user => {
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
