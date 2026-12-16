import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { scheduleDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { and, eq, gt } from 'drizzle-orm';
import { makePgCheckedSelectSqlRaw, PgCheckFieldMode } from 'p/d';
import {
  IScheduleWidget,
  IScheduleWidgetUser,
  LocalSokiAuth,
  ScheduleWidgetRegType,
  scheduleWidgetRegTypeRights,
  scheduleWidgetUserRights,
  ScheduleWidgetUserRoleRight,
  SokiAuthLogin,
} from 'shared/api';
import { IndexTsjrpcModel } from 'shared/api/tsjrpc/index/basics.tsjrpc.model';
import { howMillisecondsInDay, howMillisecondsInMin } from 'shared/const/ms';
import { Bool } from 'shared/enums';
import { LocaleGroupKey } from 'shared/model/+locale/_LocaleGroupKey';
import { itNNil } from 'shared/utils';
import { objectKeys, objectLength } from 'shared/utils/object.utils';
import { knownStameskaIconNames, knownStameskaIconNamesMd5Hash } from 'shared/values/index/known-icons';
import { StameskaIconName } from 'stameska-icon/pack';
import { StameskaIconPack } from 'stameska-icon/utils';
import { WebSocket } from 'ws';
import { indexStameskaIconsFileStore, otherFooterIconFileStore } from '../../file-stores';
import { migrateScheduleUsersAndSave } from '../../schedules/migrate-schedule-users';
import { schServerTsjrpcShareMethods } from '../../schedules/tsjrpc.shares';
import { takeUserRoleTiny } from '../../tinies/userRoleTiny';
import { takeUserTiny } from '../../tinies/userTiny';
import { indexServerTsjrpcShareMethods } from '../../tsjrpc.methods';
import { checkIsFreshClientVersion } from './checkIsFreshClientVersion';
import { localeGroupMinVersions } from './locale-version-blockers';
import { makeUserAccessRights } from './makeUserAccessRights';
import { rotateOtherFooterIcon } from './otherFooterIcons';

export const throwIfNoEditorLocaleAccess = async (auth: LocalSokiAuth | nil) => {
  try {
    await throwIfNoUserAccessRight(auth, AccessRightRule.CmEditor, CRUDOperation.R);
  } catch {
    await throwIfNoUserAccessRight(auth, AccessRightRule.DashVisitsDashboard, CRUDOperation.R);
  }
};

/** Локальный (серверный) номер суток — смена значения означает переход через полночь. */
const localDay = (ts: number) =>
  Math.floor((ts - new Date(ts).getTimezoneOffset() * howMillisecondsInMin) / howMillisecondsInDay);

export const indexTSJRPCBaseRequestFreshes = {
  requestFreshes: async (
    { lastModfiedAt, iconPacks: userIconPacks, iconsMd5Hash: userIconsMd5Hash, otherFooterIcon },
    { client, auth, visitInfo },
  ) => {
    if (!visitInfo || visitInfo.version < localeGroupMinVersions[LocaleGroupKey.Base]) return;

    /** @deprecated */
    lastModfiedAt = Math.trunc(lastModfiedAt);

    const isNoAuth = auth == null;
    const login = auth?.login;
    const userInfo = login ? await takeUserTiny({ l: login }, false) : null;
    const userId = userInfo?.id;
    const someScheduleUser = (user: IScheduleWidgetUser) => user.id === userId;

    if (login && client) {
      if (userInfo && userInfo.m > lastModfiedAt) {
        await refreshUserAccessRights(login, client, userInfo.m);
      } else {
        const userRole = userInfo?.r && (await takeUserRoleTiny({ n: userInfo.r }, false));

        if (userRole && userRole.m > lastModfiedAt) {
          await refreshUserAccessRights(login, client, userRole.m);
        }
      }
    }

    const schedules: IScheduleWidget[] = [];

    const freshSchedules = await db
      .select({
        sch: makePgCheckedSelectSqlRaw(scheduleDB, {
          id: PgCheckFieldMode.Remove,
          isRemoved: PgCheckFieldMode.Remove,
          games: PgCheckFieldMode.RemoveIfNull,
          withTech: `=${Bool.False}`,
          isPaused: `=${Bool.False}`,
          isRemoteControlsAllowed: `=${Bool.False}`,
          appInform: `=${Bool.True}`,
          prevStart: `=0`,
        }),
      })
      .from(scheduleDB)
      .where(and(gt(scheduleDB.m, lastModfiedAt), eq(scheduleDB.isRemoved, Bool.False)));

    for (const { sch } of freshSchedules) await migrateScheduleUsersAndSave(sch);

    freshSchedules.forEach(({ sch }): number | null => {
      const removedSch = { w: sch.w, isRemoved: 1 } as IScheduleWidget;

      if (scheduleWidgetRegTypeRights.checkIsHasRights(sch.ctrl.type, ScheduleWidgetRegType.Public)) {
        return schedules.push(sch);
      }

      if (isNoAuth) return schedules.push(removedSch);
      if (!sch.ctrl.users.some(someScheduleUser)) return schedules.push(removedSch);

      return schedules.push(sch);
    });

    if (userIconsMd5Hash !== knownStameskaIconNamesMd5Hash || !userIconPacks?.length || !!schedules.length) {
      const userActualIconDict: PRecord<StameskaIconName, StameskaIconPack | null> = {};
      const knownIconNamesSet = new Set<StameskaIconName>(objectKeys(knownStameskaIconNames));

      userIconPacks?.forEach(iconName => {
        if (knownIconNamesSet.has(iconName)) {
          knownIconNamesSet.delete(iconName);

          if (userActualIconDict[iconName] === null) {
            delete userActualIconDict[iconName];
          }
          return;
        }

        userActualIconDict[iconName] = null;
      });

      knownIconNamesSet.forEach(knownIconName => {
        userActualIconDict[knownIconName] = indexStameskaIconsFileStore.getValue()[knownIconName];
      });

      const userIconPacksSet = new Set(userIconPacks);
      const userAccessSchedules: IScheduleWidget[] = [];

      freshSchedules.forEach(({ sch }) => {
        if (scheduleWidgetRegTypeRights.checkIsHasRights(sch.ctrl.type, ScheduleWidgetRegType.Public)) {
          userAccessSchedules.push(sch);
        } else {
          if (
            scheduleWidgetUserRights.checkIsHasRights(
              sch.ctrl.users.find(user => user.id === userId)?.R,
              ScheduleWidgetUserRoleRight.Read,
            )
          )
            userAccessSchedules.push(sch);
        }
      });

      userAccessSchedules
        .map(extractAllScheduleIcons)
        .flat(2)
        .filter(itNNil)
        .forEach(iconName => {
          if (userIconPacksSet.has(iconName)) return;
          userActualIconDict[iconName] = indexStameskaIconsFileStore.getValue()[iconName];
        });

      if (knownStameskaIconNamesMd5Hash !== userIconsMd5Hash || objectLength(userActualIconDict))
        indexServerTsjrpcShareMethods.updateKnownIconPacks(
          {
            actualIconPacks: userActualIconDict,
            iconsMd5Hash: knownStameskaIconNamesMd5Hash,
          },
          client,
        );
    }

    if (schedules.length) schServerTsjrpcShareMethods.refreshSchedules({ schs: schedules }, client);

    const otherFooterIconStore = otherFooterIconFileStore.getValue();

    if (otherFooterIconStore.iconNames.length && localDay(Date.now()) !== localDay(otherFooterIconStore.m))
      rotateOtherFooterIcon();

    if (
      otherFooterIcon === undefined ||
      otherFooterIcon === otherFooterIconStore.icon ||
      !client ||
      !checkIsFreshClientVersion(visitInfo)
    )
      return;

    indexServerTsjrpcShareMethods.otherFooterIcon({ icon: otherFooterIconStore.icon }, client);
  },
} satisfies ServerTsjrpcSatisfy<IndexTsjrpcModel>;

const extractIcon = <Icon>(it: { icon?: Icon }) => it.icon;
const extractAllScheduleIcons = (sch: IScheduleWidget) => {
  return sch
    ? [
        //
        sch.tatts?.map(extractIcon) ?? [],
        sch.ctrl?.roles?.map(extractIcon) ?? [],
        sch.lists?.cats?.map(extractIcon) ?? [],
      ]
    : [];
};

const refreshUserAccessRights = async (login: SokiAuthLogin, client: WebSocket, mod: number) =>
  indexServerTsjrpcShareMethods.refreshAccessRights_1({ rights: await makeUserAccessRights(login), mod }, client);
