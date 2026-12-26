import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq } from 'drizzle-orm';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';

export const takeNoTrackTimemarksComws = async () =>
  (
    await db
      .select({
        w: comDB.w,
        m: comDB.m,
        n: comDB.n,
        t: comDB.t,
        c: comDB.c,
        c1: comDB.c1,
        b: comDB.b,
        bpm: comDB.bpm,
        d: comDB.d,
        l: comDB.l,
        p: comDB.p,
        s: comDB.s,
        o: comDB.o,
        al: comDB.al,
        nl: comDB.nl,
        am: comDB.am,
        isRemoved: comDB.isRemoved,
      })
      .from(comDB)
      .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
      .orderBy(asc(comDB.w))
  )
    .filter(comRow => {
      if (!comRow.al?.length) return false;
      if (!comRow.al.some(src => !comRow.am?.[src])) return false;

      try {
        const com = new CmCom(comRow, null, null, Bool.False);
        const expandLines = com.makeExpandLines(null);
        const has0 = comRow.nl?.[0] != null;
        return com.makeExpandSlides([has0 ? 0 : 1], true, undefined, expandLines).length > 0;
      } catch (_error) {
        return false;
      }
    })
    .map(row => row.w);
