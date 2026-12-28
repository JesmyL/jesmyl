import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';

export const takeNoAudioComws = async () =>
  (
    await db
      .select({ w: comDB.w, al: comDB.al })
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
      .orderBy(asc(comDB.w))
  )
    .filter(row => !row.al?.length)
    .map(row => row.w);
