import { JsonSecureString } from 'back/json-secure';
import { sql } from 'drizzle-orm';
import { bigint, jsonb, pgTable, serial, smallint, text } from 'p/d';
import { UserAuth, UserLogin } from 'shared/api';
import { UserAccessRole } from 'shared/model/index/access-rights';
import { UserInfoWithRole } from 'back/complect/model/user.model';
import { Bool, Do } from 'shared/enums';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';
import { iife, itIt } from 'shared/utils';
import { db } from '../drizzle.db';

export type UserId = NumberBrand<'UserId'>;

export const userDB = pgTable('users', {
  id: serial('id').primaryKey().$type<UserId>().notNull(),

  l: text('login').unique().$type<UserLogin>().notNull(),
  ls: text('logins').array().$type<UserLogin[]>().notNull(),

  m: bigint('modifiedAt', { mode: 'number' })
    .notNull()
    .$defaultFn(() => Date.now()),

  auth: text('secureAuth').$type<JsonSecureString<OmitOwn<UserAuth, 'login'>>>().notNull(),

  rights: jsonb('rules').$type<UserAccessRightRules>().notNull(),

  r: text('role').$type<UserAccessRole>(),

  mutedUntil: bigint('mutedUntil', { mode: 'number' }),
  isSilent: smallint('isSilent').$type<Bool>().notNull().default(Bool.False),
});

if (!Do.It) itIt<UserInfoWithRole>(userDB.$inferSelect);

iife(async () => {
  await db.execute(sql`SELECT setval(pg_get_serial_sequence('users','id'),COALESCE(MAX(id),0)+1,false)FROM users;`);
});
