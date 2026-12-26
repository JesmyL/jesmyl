import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { hasTextReplacementErrors } from './hasTextReplacementErrors';

export const takeTextReplacementErrorsComws = async () => {
  const candidates = (
    await db
      .select({ w: comDB.w, rp: comDB.rp })
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
      .orderBy(asc(comDB.w))
  ).filter(({ rp }) => rp?.length);

  if (!candidates.length) return [];

  const rows = await db
    .select()
    .from(comDB)
    .where(
      inArray(
        comDB.w,
        candidates.map(({ w }) => w),
      ),
    )
    .orderBy(asc(comDB.w));

  return rows.filter(hasTextReplacementErrors).map(row => row.w);
};
