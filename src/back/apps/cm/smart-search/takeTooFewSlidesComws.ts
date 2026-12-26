import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { CmComWid } from 'shared/api';
import { Bool } from 'shared/enums';
import { takeFlatCmComAudioMarkPack } from 'shared/utils/cm/com/takeFlatCmComAudioMarkPack.utils';
import { objectLength } from 'shared/utils/object.utils';
import { takeTooFewSlidesComResult } from './takeTooFewSlidesComResult';
import { takeTupleMarksCount } from './takeTupleMarksCount';

export const takeTooFewSlidesComws = async () => {
  const comRows = await db
    .select({ w: comDB.w, nl: comDB.nl, al: comDB.al, am: comDB.am })
    .from(comDB)
    .where(and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)))
    .orderBy(asc(comDB.w));
  const candidateWids = comRows
    .filter(({ nl, al, am }) => {
      const marks = takeFlatCmComAudioMarkPack(am);

      return (nl?.[0] != null || nl?.[1] != null) && (al ?? []).some(src => takeTupleMarksCount(marks?.[src]) >= 3);
    })
    .map(({ w }) => w);
  const candidateComRows = candidateWids.length
    ? await db.select().from(comDB).where(inArray(comDB.w, candidateWids)).orderBy(asc(comDB.w))
    : [];

  const comws: CmComWid[] = [];
  const dsc: PRecord<CmComWid, string> = {};

  candidateComRows.forEach(comRow => {
    try {
      const result = takeTooFewSlidesComResult(comRow);
      if (!result) return;
      comws.push(result.comw);
      if (result.dsc) dsc[result.comw] = result.dsc;
    } catch (_error) {
      return;
    }
  });

  return objectLength(dsc) ? { comws, dsc } : { comws };
};
