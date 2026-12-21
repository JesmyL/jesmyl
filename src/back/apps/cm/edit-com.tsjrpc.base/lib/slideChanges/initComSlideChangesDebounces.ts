import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { sql } from 'drizzle-orm';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { restartComSlideChangesDebounce, runComSlideChangesEvaluation } from './comSlideChangesDebounce.utils';

export const initComSlideChangesDebounces = async () => {
  const rows = await db
    .select({ w: comDB.w, sc: comDB.sc })
    .from(comDB)
    .where(sql`${comDB.sc} IS NOT NULL AND COALESCE((${comDB.sc}->>'sh')::int, 0) = 0`);

  const now = Date.now();

  rows.forEach(({ w, sc: rawSc }) => {
    const sc = normalizeCmComSlideChanges(rawSc);
    if (!sc?.dl) return;

    if (sc.dl <= now) runComSlideChangesEvaluation(w);
    else restartComSlideChangesDebounce(w, sc.dl - now);
  });
};
