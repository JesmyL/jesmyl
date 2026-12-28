import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { objectKeys, objectValues } from 'shared/utils/object.utils';

export const takeImpreciseMarkTimesComws = async () =>
  (
    await db
      .select({ w: comDB.w, am: comDB.am })
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
      .orderBy(asc(comDB.w))
  )
    .filter(
      ({ am }) =>
        am != null && objectValues(am).some(src => objectKeys(src).some(time => Math.round(+time * 100) % 10 !== 0)),
    )
    .map(it => it.w);
