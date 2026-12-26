import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq } from 'drizzle-orm';
import { CmComOrderWidNever } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';

export const takeHiddenBlocksComws = async () =>
  (
    await db
      .select()
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
      .orderBy(asc(comDB.w))
  )
    .filter(comRow => {
      try {
        const ords = new CmCom(comRow, null, null, Bool.False).setOrders() ?? [];
        return ords.some(ord => ord.wid !== CmComOrderWidNever && !ord.isVisible);
      } catch (_error) {
        return false;
      }
    })
    .map(it => it.w);
