import { takeScheduleWidgetTiny } from 'back/apps/index/schedules/schedule.tiny';
import { takeAudioLinkHostByTail } from 'back/audio/lib/md5LinkRedirectDict';
import { comDB, user2ComDB, userDB } from 'back/drizzle.schema';
import { db, dbUpdate } from 'back/drizzle/drizzle.db';
import { selectUser2Com } from 'back/drizzle/ex/user2Com.utils';
import { schComHistoryDB } from 'back/drizzle/schema/schComHistory';
import { backLocaleError } from 'back/locales/back';
import { TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import { takeLogginedAuthOrThrow } from 'back/utils';
import { and, desc, eq } from 'drizzle-orm';
import { CmComWid } from 'shared/api';
import { CmTsjrpcModel } from 'shared/api/tsjrpc/cm/tsjrpc.model';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { checkIsNil } from 'shared/utils/checkIs';
import { takeCmHttpLinkDataEntry, takeCmMp3SiteOrigins } from '../complect/com-http-links';
import { cmEditCatServerTsjrpcBase } from '../edit-cat.tsjrpc.base';
import { cmEditComExternalsTsjrpcBaseServer } from '../edit-com-externals.tsjrpc.base';
import { cmEditComOrderServerTsjrpcBase } from '../edit-com-order.tsjrpc.base';
import { cmEditComServerTsjrpcBase } from '../edit-com.tsjrpc.base';
import { cmEditorTsjrpcBaseServer } from '../editor.tsjrpc.base';
import { cmUserStoreTsjrpcBaseServer } from '../user-store.tsjrpc.base';
import { cmServerTsjrpcBaseExchangeFreshComCommentBlocks } from './exchangeFreshComCommentBlocks';
import { cmServerTsjrpcBaseRequestFreshes } from './requestFreshes';
import { makeFreshComAudioMarksPack_v1 } from './takeFreshComAudioMarksPack';

const audioMarksMinVersion = 1386;

const takeFreshAudioMarksHolder = async ({ mod, comw }: { mod: number; comw: CmComWid }) => {
  if (checkIsNil(mod)) throw backLocaleError(BackLocaleKey.CmOperationFailed);

  const marksHolder = (
    await db.select({ marks: comDB.am, m: comDB.amMod }).from(comDB).where(eq(comDB.w, comw)).limit(1)
  ).at(0);

  return !marksHolder || (marksHolder.m <= mod && marksHolder.m) ? null : marksHolder;
};

export const cmServerTsjrpcBase = new (class Cm extends TsjrpcBaseServer<CmTsjrpcModel> {
  constructor() {
    super({
      scope: 'Cm',
      methods: {
        ...cmServerTsjrpcBaseRequestFreshes,
        ...cmServerTsjrpcBaseExchangeFreshComCommentBlocks,

        pullComComments: async ({ comw }, tool) => {
          const auth = takeLogginedAuthOrThrow(tool.auth);

          const user2ComHolder = (
            await selectUser2Com({ c: user2ComDB.comment, mod: user2ComDB.commentMod })
              .where(and(eq(userDB.l, auth.login)))
              .limit(1)
          ).at(0);

          return {
            value:
              user2ComHolder?.c && user2ComHolder?.mod
                ? {
                    m: user2ComHolder.mod,
                    dl: user2ComHolder.c,
                    comw,
                  }
                : undefined,
          };
        },

        printComwVisit: async ({ comw }) => {
          const where = eq(comDB.w, comw);
          const visits = (await db.select({ v: comDB.visits }).from(comDB).where(where).limit(1)).at(0)?.v ?? 0;

          await dbUpdate(comDB, { visits: visits + 1 }, where);
        },

        takeComwVisitsCount: async ({ comw }) => ({
          value: (await db.select({ v: comDB.visits }).from(comDB).where(eq(comDB.w, comw)).limit(1)).at(0)?.v ?? 0,
        }),

        getComwVisits: async () => ({
          value: (await db.select({ v: comDB.visits, w: comDB.w }).from(comDB)).reduce(
            (acc, { v, w }) => {
              acc[w] = v;
              return acc;
            },
            {} as PRecord<CmComWid, number>,
          ),
        }),

        takeFreshComAudioMarksPack_v1: async ({ mod, comw }, { visitInfo }) => ({
          value:
            !visitInfo || visitInfo.version < audioMarksMinVersion
              ? { comw, m: 0, marks: null }
              : makeFreshComAudioMarksPack_v1(comw, await takeFreshAudioMarksHolder({ mod, comw })),
        }),

        getSchEventComPackMod: async ({ schw, dayi }) => {
          const sch = await takeScheduleWidgetTiny({ w: schw });
          const result = (
            await db
              .select({ w: schComHistoryDB.w })
              .from(schComHistoryDB)
              .where(and(eq(schComHistoryDB.schId, sch.id), eq(schComHistoryDB.dayi, dayi)))
              .orderBy(desc(schComHistoryDB.w))
              .limit(1)
          ).at(0);

          return { value: { mod: result?.w ?? 0 } };
        },

        getLinkLeadNumHost: ({ num }) => ({ value: { host: takeCmHttpLinkDataEntry(`${num}~`)?.host } }),
        takeMp3SiteOrigins: () => ({ value: takeCmMp3SiteOrigins() }),
        getAudioTailHost: async ({ tail }) => ({ value: { host: await takeAudioLinkHostByTail(tail) } }),
      },
    });
  }
})();

cmEditComServerTsjrpcBase.$$register();
cmEditComExternalsTsjrpcBaseServer.$$register();
cmEditCatServerTsjrpcBase.$$register();
cmEditComOrderServerTsjrpcBase.$$register();
cmEditorTsjrpcBaseServer.$$register();
cmUserStoreTsjrpcBaseServer.$$register();
