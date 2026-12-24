import { userDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { jsonParseSecure } from 'back/json-secure';
import { inArray, or } from 'drizzle-orm';
import { UserAuth } from 'shared/api';
import { UsersDisplayInfo, UsersDisplayInfoQuery } from 'shared/model/index/user.model';

export const takeUsersDisplayInfo = async ({
  userIds = [],
  logins = [],
}: UsersDisplayInfoQuery): Promise<UsersDisplayInfo[]> => {
  if (!userIds.length && !logins.length) return [];

  const where =
    userIds.length && logins.length
      ? or(inArray(userDB.id, userIds), inArray(userDB.l, logins))
      : userIds.length
        ? inArray(userDB.id, userIds)
        : inArray(userDB.l, logins);

  const rows = await db.select({ id: userDB.id, l: userDB.l, auth: userDB.auth }).from(userDB).where(where);

  return rows.map(it => {
    const uauth = jsonParseSecure<UserAuth>(it.auth);

    return {
      id: it.id,
      l: it.l,
      uauth: {
        login: uauth.login,
        fio: uauth.fio,
        nick: uauth.nick,
        email: uauth.email,
      },
    };
  });
};
