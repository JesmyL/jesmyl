import { constantsConfigFileStore } from 'back/apps/index/schedules/file-stores';
import { takeScheduleWidgetTiny } from 'back/apps/index/schedules/schedule.tiny';
import { takeUserTiny } from 'back/apps/index/tinies/userTiny';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import {
  catDB,
  comDB,
  sch2ComDB,
  schComHistoryDB,
  scheduleDB,
  user2ComDB,
  userDB,
  userExtDB,
} from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { PgCheckFieldMode } from 'back/drizzle/ex';
import { makePgCheckedSelectExportableComSqlRaw } from 'back/drizzle/ex/com.selectors';
import { selectUser2Com } from 'back/drizzle/ex/user2Com.utils';
import { SchId } from 'back/drizzle/schema/schedule';
import { selectUserExt } from 'back/drizzle/selectUserExt';
import { and, desc, eq, gt } from 'drizzle-orm';
import {
  CmComInSchDayEvWr,
  CmScheduleDayEventComwsPack,
  ComsInScheduleIntp,
  ICmComCommentBlock,
  IExportableCom,
  ScheduleWidgetDayEventMi,
  ScheduleWidgetDayi,
  ScheduleWidgetWid,
} from 'shared/api';
import { CmTsjrpcModel } from 'shared/api/tsjrpc/cm/tsjrpc.model';
import { Bool, Do } from 'shared/enums';
import { CmRemovedComStub } from 'shared/model/cm/com.model';
import { checkIsNotNil } from 'shared/utils/checkIs';
import { objectLength, objectValues } from 'shared/utils/object.utils';
import { takeUserAuthName } from 'shared/utils/user.utils';
import { exportableCatFromRow } from '../cat.db';
import { cmShareServerTsjrpcMethodsRefreshComWidRefDictClientSelector } from '../client-selectors-by-visit';
import { takeComwTiny } from '../com.tiny';
import { chordPackFileStore, cmComWidRefGroupDictFileStore } from '../file-stores';
import { cmShareServerTsjrpcMethods } from '../tsjrpc.shares';

export const cmServerTsjrpcBaseRequestFreshes = {
  requestFreshes: async ({ lastModfiedAt, hiddenModifiedAt }, { client, auth, visitInfo }) => {
    lastModfiedAt = Math.trunc(lastModfiedAt);
    const hiddenMod = hiddenModifiedAt == null ? lastModfiedAt : Math.trunc(hiddenModifiedAt);

    try {
      if (
        cmComWidRefGroupDictFileStore.isFileExists() &&
        cmComWidRefGroupDictFileStore.fileModifiedAt() > lastModfiedAt &&
        cmShareServerTsjrpcMethodsRefreshComWidRefDictClientSelector(visitInfo)
      ) {
        const refs = cmComWidRefGroupDictFileStore.getValue();

        cmShareServerTsjrpcMethods.refreshComWidRefDict(
          {
            refs,
            mod: cmComWidRefGroupDictFileStore.fileModifiedAt(),
          },
          client,
        );
      }
    } catch (error) {
      console.error('requestFreshes refsDict failed', error);
    }

    try {
      const comSelector = makePgCheckedSelectExportableComSqlRaw({
        am: PgCheckFieldMode.Remove,
        amp: PgCheckFieldMode.Remove,
        sc: PgCheckFieldMode.Remove,
      });

      const freshComs = await db
        .select({ c: comSelector })
        .from(comDB)
        .where(and(gt(comDB.m, lastModfiedAt), eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, Bool.False)));

      const freshHiddenComs = await db
        .select({ c: comSelector })
        .from(comDB)
        .where(and(gt(comDB.m, hiddenMod), eq(comDB.hidden, Bool.True)));

      const freshNormalRemovedComs = await db
        .select({ w: comDB.w, m: comDB.m })
        .from(comDB)
        .where(and(gt(comDB.m, lastModfiedAt), eq(comDB.isRemoved, Bool.True), eq(comDB.hidden, Bool.False)));

      if (freshComs.length || freshHiddenComs.length || freshNormalRemovedComs.length) {
        let normalMaxMod = 0;
        let hiddenMaxMod = 0;

        const coms: (IExportableCom | CmRemovedComStub)[] = freshComs.map(it => {
          normalMaxMod = Math.max(normalMaxMod, it.c.m);
          return it.c;
        });

        freshHiddenComs.forEach(it => {
          hiddenMaxMod = Math.max(hiddenMaxMod, it.c.m);
          coms.push(it.c);
        });

        freshNormalRemovedComs.forEach(({ w, m }) => {
          normalMaxMod = Math.max(normalMaxMod, m);
          coms.push({ w, isRemoved: Bool.True });
        });

        const maxMod = Math.max(normalMaxMod, hiddenMaxMod);

        cmShareServerTsjrpcMethods.refreshComList(
          {
            coms,
            modifiedAt: hiddenModifiedAt == null ? maxMod : normalMaxMod,
            hiddenModifiedAt: hiddenModifiedAt == null ? maxMod : hiddenMaxMod,
          },
          client,
        );
      }
    } catch (error) {
      console.error('requestFreshes freshComs failed', error);
    }

    try {
      const freshCats = await db.select().from(catDB).where(gt(catDB.m, lastModfiedAt));

      if (freshCats.length) {
        let maxMod = 0;

        const cats = freshCats.map(row => {
          maxMod = Math.max(maxMod, row.m);
          return exportableCatFromRow(row);
        });

        const existCatws = (await db.select({ w: catDB.w }).from(catDB).where(eq(catDB.isRemoved, Bool.False))).map(
          it => it.w,
        );

        cmShareServerTsjrpcMethods.refreshCatList({ cats, modifiedAt: maxMod, existCatws }, client);
      }
    } catch (error) {
      console.error('requestFreshes freshCats failed', error);
    }

    try {
      if (chordPackFileStore.fileModifiedAt() > lastModfiedAt) {
        cmShareServerTsjrpcMethods.refreshChordPack(
          {
            modifiedAt: chordPackFileStore.fileModifiedAt(),
            pack: chordPackFileStore.getValue(),
          },
          client,
        );
      }
    } catch (error) {
      console.error('requestFreshes chordPack failed', error);
    }

    if (visitInfo && visitInfo.version >= 1230) {
      try {
        const freshComsInSchEvent = await db.select().from(sch2ComDB).where(gt(sch2ComDB.intpMod, lastModfiedAt));

        if (objectLength(freshComsInSchEvent)) {
          let mod = 0;
          const intpsDict: Record<ScheduleWidgetWid, ComsInScheduleIntp> = {};

          for (const { comId, intp, intpMod, schId } of freshComsInSchEvent) {
            mod = Math.max(intpMod, mod);
            const sch = await takeScheduleWidgetTiny({ id: schId }, false);
            const com = await takeComwTiny({ id: comId }, false);

            if (com && sch) {
              ((intpsDict[sch.w] ??= { schw: sch.w, intp: {} }).intp ??= {})[com.w] = intp;
            }
          }

          cmShareServerTsjrpcMethods.freshSchEvComIntp_v1({ intps: objectValues(intpsDict), mod }, client);
        }
      } catch (error) {
        console.error('requestFreshes schEvComIntp failed', error);
      }

      try {
        const allSchedules = await db.select({ id: scheduleDB.id }).from(scheduleDB);

        const packDict: Record<
          `${SchId}/${ScheduleWidgetDayi}/${ScheduleWidgetDayEventMi}`,
          typeof schComHistoryDB.$inferSelect
        > = {};

        for (const { id } of allSchedules) {
          const comwsPacks = await db
            .select()
            .from(schComHistoryDB)
            .where(and(eq(schComHistoryDB.schId, id), gt(schComHistoryDB.w, lastModfiedAt as CmComInSchDayEvWr)))
            .orderBy(desc(schComHistoryDB.w));

          comwsPacks.forEach(pack => {
            const key = `${pack.schId}/${pack.dayi}/${pack.eventMi}` as const;
            if (!packDict[key] || packDict[key].w < pack.w) packDict[key] = pack;
          });
        }

        const lastPacks = objectValues(packDict);

        if (objectLength(lastPacks)) {
          const packs: CmScheduleDayEventComwsPack[] = [];

          for (const { schId, userId, ...packRest } of lastPacks) {
            const user = await takeUserTiny({ id: userId }, false);
            const sch = await takeScheduleWidgetTiny({ id: schId }, false);

            if (!user || !sch) continue;

            packs.push({ fio: takeUserAuthName(user.uauth) || '??', schw: sch.w, ...packRest });
          }

          cmShareServerTsjrpcMethods.freshSchDayEvComws({ packs }, null);
        }
      } catch (error) {
        console.error('requestFreshes schDayEvComws failed', error);
      }
    }

    try {
      if (visitInfo && visitInfo.version > 1039)
        if (constantsConfigFileStore.fileModifiedAt() > lastModfiedAt) {
          cmShareServerTsjrpcMethods.refreshConstConfig(
            {
              config: constantsConfigFileStore.getValue(),
              mod: constantsConfigFileStore.fileModifiedAt(),
            },
            client,
          );
        }
    } catch (error) {
      console.error('requestFreshes constantsConfig failed', error);
    }

    try {
      if (auth?.login != null) {
        const login = auth.login;
        const userExt = (await selectUserExt({ u: userExtDB }).where(eq(userDB.l, login)).limit(1)).at(0)?.u;

        do {
          let maxMod = 0;

          const commentHolders = await selectUser2Com({
            dl: user2ComDB.comment,
            mod: user2ComDB.commentMod,
            comw: comDB.w,
          }).where(and(eq(userDB.l, login), gt(user2ComDB.commentMod, lastModfiedAt)));

          if (commentHolders.length > 0) {
            const comments: ICmComCommentBlock[] = [];

            commentHolders.forEach(({ dl, mod, comw }) => {
              if (!comw) return;
              if (mod) maxMod = Math.max(maxMod, mod);

              return comments.push({ comw, m: 0, dl: dl || undefined });
            });

            cmShareServerTsjrpcMethods.refreshComComments({ comments, mod: maxMod, alts: userExt?.cmCommAlts }, client);
          }
        } while (Do.Not);

        if (userExt) {
          if (userExt.cmFavComToolsMod > lastModfiedAt) {
            cmShareServerTsjrpcMethods.favTools_v1(
              {
                mod: userExt.cmFavComToolsMod,
                tools: userExt.cmComTools,
              },
              client,
            );
          }

          if (userExt.cmEToolsMod > lastModfiedAt && visitInfo && visitInfo.version >= 1408) {
            cmShareServerTsjrpcMethods.eTools(
              {
                mod: userExt.cmEToolsMod,
                tools: userExt.eTools,
              },
              client,
            );
          }

          if (userExt.cmFavComMod > lastModfiedAt) {
            cmShareServerTsjrpcMethods.refreshComFavs(
              {
                comws: (
                  await db
                    .select({ w: comDB.w })
                    .from(user2ComDB)
                    .leftJoin(comDB, eq(comDB.id, user2ComDB.comId))
                    .where(and(eq(user2ComDB.isFav, true), eq(user2ComDB.userId, userExt.userId)))
                    .orderBy(comDB.w)
                )
                  .map(it => it.w)
                  .filter(checkIsNotNil),
                mod: userExt.cmFavComMod,
              },
              client,
            );
          }
        }
      }
    } catch (error) {
      console.error('requestFreshes authLogin failed', error);
    }
  },
} satisfies ServerTsjrpcSatisfy<CmTsjrpcModel>;
