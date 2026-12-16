import { bigint, jsonb, pgTable, serial, text } from 'p/d';
import { Do } from 'shared/enums';
import { UserAccessRole, UserAccessRoleInfo } from 'shared/model/index/access-rights';
import { UserAccessRightRules } from 'shared/model/index/access-rights.model';
import { itIt } from 'shared/utils';

export type UserRoleId = NumberBrand<'UserRoleId'>;

export const userRoleDB = pgTable('userRole', {
  id: serial('id').$type<UserRoleId>().primaryKey().notNull(),

  m: bigint('modifiedAt', { mode: 'number' })
    .notNull()
    .$defaultFn(() => Date.now())
    .$onUpdateFn(() => Date.now()),

  n: text('name').unique().$type<UserAccessRole>().notNull(),

  r: jsonb('rules').$type<UserAccessRightRules>(),
});

if (!Do.It) itIt<UserAccessRoleInfo>(userRoleDB.$inferSelect);
