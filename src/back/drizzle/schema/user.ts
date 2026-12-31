import { JsonSecureString } from 'back/json-secure';
import { bigint, boolean, jsonb, pgTable, serial, smallint, text } from 'p/d';
import { UserAuth, UserLogin } from 'shared/api';
import { UserAccessRole } from 'shared/model/index/access-rights';
import { UserInfoWithRole } from 'back/complect/model/user.model';
import { Bool, Do } from 'shared/enums';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';
import { itIt } from 'shared/utils';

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
  isSchEvProblemPush: boolean('isSchEvProblemPush').notNull().default(false),
});

if (!Do.It) itIt<UserInfoWithRole>(userDB.$inferSelect);
