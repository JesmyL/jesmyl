/* eslint-disable @typescript-eslint/no-explicit-any */
import { eq } from 'drizzle-orm';
import { PgSelectBase, SelectedFields } from 'drizzle-orm/pg-core';
import { db } from './drizzle.db';
import { userDB } from './schema/user';
import { userExtDB } from './schema/userExt';

export const selectUserExt = <const Sel extends SelectedFields, Ret extends PgSelectBase<any, Sel, 'multiple', any>>(
  sel: Sel,
) => db.select(sel).from(userExtDB).leftJoin(userDB, eq(userExtDB.userId, userDB.id)) as unknown as Ret;
