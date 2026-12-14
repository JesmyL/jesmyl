import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { asc, eq } from 'drizzle-orm';
import { Bool } from 'shared/enums';
import { hasChordsCountMismatch } from './hasChordsCountMismatch';
import { hasIdenticalLinkApplikatura } from './hasIdenticalLinkApplikatura';

export const takeChordsMismatchComws = async () =>
  (await db.select().from(comDB).where(eq(comDB.isRemoved, Bool.False)).orderBy(asc(comDB.w)))
    .filter(comRow => hasChordsCountMismatch(comRow) || hasIdenticalLinkApplikatura(comRow))
    .map(comRow => comRow.w);
