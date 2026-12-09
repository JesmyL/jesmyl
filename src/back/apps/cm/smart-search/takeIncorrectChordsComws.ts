import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { chordsBlockIncorrectMessage } from 'shared/utils/cm/com/chordsBlockIncorrectMessage';

export const takeIncorrectChordsComws = async () =>
  (
    await db
      .select({ w: comDB.w, c: comDB.c, c1: comDB.c1 })
      .from(comDB)
      .where(eq(comDB.isRemoved, Bool.False))
      .orderBy(asc(comDB.w))
  )
    .filter(
      ({ c, c1 }) =>
        c.some(block => chordsBlockIncorrectMessage(block, Bool.False).errors?.length) ||
        c1?.some(block => chordsBlockIncorrectMessage(block, Bool.True).errors?.length),
    )
    .map(it => it.w);
