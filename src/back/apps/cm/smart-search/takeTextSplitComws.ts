import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq, sql } from 'drizzle-orm';
import { Bool } from 'shared/enums';

export const takeTextSplitComws = async (isOnlyFirstSplit: boolean) =>
  (
    await db
      .select({ w: comDB.w })
      .from(comDB)
      .where(
        and(
          eq(comDB.isRemoved, Bool.False),
          eq(comDB.hidden, Bool.False),
          isOnlyFirstSplit
            ? sql`(jsonb_path_exists(${comDB.nl}, '$[0] ? (@ != null)') and not jsonb_path_exists(${comDB.nl}, '$[1 to last] ? (@ != null)'))`
            : sql`(${comDB.nl} is null or not jsonb_path_exists(${comDB.nl}, '$[*] ? (@ != null)'))`,
        ),
      )
      .orderBy(asc(comDB.w))
  ).map(it => it.w);
