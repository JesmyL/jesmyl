import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { takeAwkwardLineBreaksResult } from './takeAwkwardLineBreaksResult';

export const takeAwkwardLineBreaksComws = async () =>
  takeAwkwardLineBreaksResult(
    await db.select().from(comDB).where(eq(comDB.isRemoved, Bool.False)).orderBy(asc(comDB.w)),
  );
