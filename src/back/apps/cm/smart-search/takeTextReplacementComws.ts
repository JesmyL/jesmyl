import { CmComWid, SokiVisit } from 'shared/api';
import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { translateBaseTexts } from 'back/locales/base';
import { and, asc, eq, sql } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { takeTextReplacementErrorsComws } from './takeTextReplacementErrorsComws';

export const takeTextReplacementComws = async (visitInfo: SokiVisit | nil) => {
  const errorComws = await takeTextReplacementErrorsComws();
  const errorComwSet = new Set(errorComws);
  const replacementComws = (
    await db
      .select({ w: comDB.w })
      .from(comDB)
      .where(
        and(
          eq(comDB.isRemoved, Bool.False),
          eq(comDB.hidden, Bool.False),
          sql`(jsonb_path_exists(${comDB.rp}, '$[*] ? (@ != null)'))`,
        ),
      )
      .orderBy(asc(comDB.w))
  )
    .map(it => it.w)
    .filter(comw => !errorComwSet.has(comw));

  const comws = [...errorComws, ...replacementComws];
  if (!errorComws.length) return { comws };

  const errorText = translateBaseTexts(visitInfo?.langi, BaseLocaleKey.Error);
  const error: PRecord<CmComWid, string> = {};
  errorComws.forEach(comw => (error[comw] = errorText));
  return { comws, error };
};
