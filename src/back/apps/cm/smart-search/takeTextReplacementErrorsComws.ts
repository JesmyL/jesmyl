import { audioLinkDB, comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { asc, eq, inArray } from 'drizzle-orm';
import { CmAudioTail } from 'shared/api';
import { Bool } from 'shared/enums';
import { hasTextReplacementErrors } from './hasTextReplacementErrors';
import { takeSmartSearchRpOptions } from './takeRuleOptions';

export const takeTextReplacementErrorsComws = async () => {
  const candidates = (
    await db
      .select({ w: comDB.w, rp: comDB.rp })
      .from(comDB)
      .where(eq(comDB.isRemoved, Bool.False))
      .orderBy(asc(comDB.w))
  ).filter(({ rp }) => rp?.length);

  if (!candidates.length) return [];

  const tails = new Set<CmAudioTail>();
  candidates.forEach(({ rp }) =>
    rp?.forEach(rule => takeSmartSearchRpOptions(rule)?.tails.forEach(tail => tails.add(tail))),
  );

  const knownTails = tails.size
    ? new Set(
        (
          await db
            .select({ key: audioLinkDB.key })
            .from(audioLinkDB)
            .where(inArray(audioLinkDB.key, [...tails]))
        ).map(row => row.key),
      )
    : new Set<CmAudioTail>();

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

  return rows.filter(row => hasTextReplacementErrors(row, knownTails)).map(row => row.w);
};
