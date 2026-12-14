import { schComHistoryDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { SchId } from 'back/drizzle/schema/schedule';
import { and, desc, eq } from 'drizzle-orm';
import { ScheduleWidgetDayEventMi, ScheduleWidgetDayi } from 'shared/api/complect/schedule-widget';

export const takeCmSchEvComws = async (schId: SchId, dayi: ScheduleWidgetDayi, eventMi: ScheduleWidgetDayEventMi) =>
  (
    await db
      .select({ comws: schComHistoryDB.comws })
      .from(schComHistoryDB)
      .where(
        and(eq(schComHistoryDB.schId, schId), eq(schComHistoryDB.dayi, dayi), eq(schComHistoryDB.eventMi, eventMi)),
      )
      .orderBy(desc(schComHistoryDB.w))
      .limit(1)
  ).at(0)?.comws ?? [];
