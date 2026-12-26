import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { takeAwkwardLineBreaksResult } from './takeAwkwardLineBreaksResult';

export const takeAwkwardLineBreaksComws = async () =>
  takeAwkwardLineBreaksResult(
    await db
      .select()
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
      .orderBy(asc(comDB.w)),
  );
