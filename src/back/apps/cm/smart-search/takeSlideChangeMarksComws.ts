import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { countCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';

export const takeSlideChangeMarksComws = async () =>
  (
    await db
      .select({ w: comDB.w, sc: comDB.sc })
      .from(comDB)
      .where(eq(comDB.isRemoved, Bool.False))
      .orderBy(asc(comDB.w))
  )
    .filter(comRow => {
      try {
        return countCmComSlideChangesMarks(comRow.sc) > 0;
      } catch (_error) {
        return false;
      }
    })
    .map(comRow => comRow.w);
