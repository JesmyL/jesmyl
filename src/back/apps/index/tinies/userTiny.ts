import { backLocaleError } from 'back/locales/back';
import { userDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { tinyMakerGenerator } from 'back/drizzle/ex/tinyMaker';
import { UserId } from 'back/drizzle/schema/user';
import { jsonParseSecure } from 'back/json-secure';
import { inArray } from 'drizzle-orm';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { UserAuth } from 'shared/api';
import { ScheduleUserDisplayInfo } from 'shared/model/index/user.model';
import { UserInfoUnsecureWithRole } from 'back/complect/model/user.model';

export const [takeUserTiny, resetUserTiny] = tinyMakerGenerator(
  0 as never as UserInfoUnsecureWithRole & { m: number },
  'l',
  backLocaleError(BackLocaleKey.UserNotFound),
  async mkSimpleWhere => (await db.select().from(userDB).where(mkSimpleWhere(userDB)).limit(1)).at(0),
  it => ({ ...it, uauth: jsonParseSecure(it.auth) }),
);

export const takeAllUsersTiny = async () =>
  (await db.select().from(userDB)).map(it => ({ ...it, uauth: jsonParseSecure(it.auth) }));

export const takeUserLoginsByIds = async (ids: UserId[]) =>
  (await Promise.all(ids.map(id => takeUserTiny({ id }, false)))).filter(user => user != null).map(user => user.l);

export const takeUsersDisplayInfoByIds = async (ids: UserId[]): Promise<ScheduleUserDisplayInfo[]> => {
  if (!ids.length) return [];

  const rows = await db
    .select({ id: userDB.id, l: userDB.l, auth: userDB.auth })
    .from(userDB)
    .where(inArray(userDB.id, ids));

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
        tgAva: uauth.tgAva,
      },
    };
  });
};
