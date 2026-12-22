import { comDB } from 'back/drizzle.schema';
import { dbUpdate } from 'back/drizzle/drizzle.db';
import { selectPgCheckedExportableCom } from 'back/drizzle/ex/com.selectors';
import { and, eq, sql } from 'drizzle-orm';
import { CmComWid } from 'shared/api';
import { Bool } from 'shared/enums';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { makeStoredCmComSlideChanges } from 'shared/utils/cm/com/makeStoredCmComSlideChanges.utils';
import { countCmComSlideChangesMarks } from 'shared/utils/cm/com/takeCmComSlideChangesMarks.utils';
import { isComSlideChangesPushNeeded } from './comSlideChangesDecision.utils';
import { sendComSlideChangesPush } from './sendComSlideChangesPush';
import { takeComSlideChangesErrorsCount } from './takeComSlideChangesErrorsCount.utils';

export const evaluateComSlideChanges = async (comw: CmComWid) => {
  const comRow = await selectPgCheckedExportableCom(comw);
  if (!comRow) return;

  const sc = normalizeCmComSlideChanges(comRow.sc);
  if (!sc?.dl || sc.sh === Bool.True) return;

  const marksCount = countCmComSlideChangesMarks(sc);
  const errorsCount = takeComSlideChangesErrorsCount(comRow);

  if (isComSlideChangesPushNeeded(marksCount, errorsCount)) {
    await sendComSlideChangesPush(comRow, marksCount, errorsCount);
  }

  await dbUpdate(
    comDB,
    { sc: makeStoredCmComSlideChanges({ ...sc, sh: Bool.True }) },
    and(eq(comDB.w, comw), sql`${comDB.sc}->>'dl' = ${String(sc.dl)}`)!,
  );
};
