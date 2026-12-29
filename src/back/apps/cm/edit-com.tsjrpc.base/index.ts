import { CRUDOperation } from 'shared/utils/index/utils';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { constantsConfigFileStore } from 'back/apps/index/schedules/file-stores';
import { takeCmAudioKeyFromLink } from 'back/audio/lib/md5LinkRedirectDict';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { comDB } from 'back/drizzle.schema';
import { db, dbDelete } from 'back/drizzle/drizzle.db';
import { makePgCheckedSelectExportableComSqlRaw } from 'back/drizzle/ex/com.selectors';
import { PgCheckFieldMode } from 'back/drizzle/ex';
import { backLocaleError } from 'back/locales/back';
import { takeBaseLocaleDict } from 'back/locales/base';
import { TsjrpcBaseServer } from 'back/tsjrpc.base.server';
import type { TSJRPCFeedbackDiff, TSJRPCFeedbackEntry } from 'back/tsjrpc.model';
import { eq } from 'drizzle-orm';
import { makeRegExp } from 'regexpert';
import { CmComIntensityLevel, CmComWid, Langi } from 'shared/api';
import { CmEditComTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com.tsjrpc.model';
import { cmComMetricNumTitles } from 'shared/const/cm/com-metric-nums';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { itNNil } from 'shared/utils';
import { checkIsNil } from 'shared/utils/checkIs';
import { takeCorrectMetronomeBpm } from 'shared/utils/cm';
import { cmComLanguages } from 'shared/utils/cm/com/const';
import { textLinesLengthIncorrects } from 'shared/utils/cm/com/textLinesLengthIncorrects';
import { transformToClearText } from 'shared/utils/cm/com/transformToClearText';
import { textToNormalizedNewlines } from 'shared/utils/string.utils';
import { cmShareServerTsjrpcMethods } from '../tsjrpc.shares';
import { modifyCom } from './lib/modifiers';
import { cmEditComServerTsjrpcNewlines } from './newlines';
import { cmEditComServerTsjrpcRpPreview } from './rpPreview';
import { cmEditComServerTsjrpcTextableBlocks } from './textableBlocks';
import { cmEditComServerTsjrpcTextReplacements } from './textReplacements';
import { clearComSlideChangesDebounce, removeComSlideChangeMarkFromCom } from './lib/slideChanges';
import { stripComSlideChanges } from './lib/stripComSlideChanges.utils';
import { cmEditComServerTsjrpcTakeComSlideChanges } from './takeComSlideChanges';
import { cmEditComServerTsjrpcAudioUpload } from './audioUpload';
import { cmEditComServerTsjrpcRpValidation } from './rpValidation/validationServer';

export const cmEditComServerTsjrpcBase = new (class CmEditCom extends TsjrpcBaseServer<CmEditComTsjrpcModel> {
  constructor() {
    super({
      scope: 'CmEditCom',
      methods: {
        ...cmEditComServerTsjrpcNewlines(),
        ...cmEditComServerTsjrpcTextableBlocks,
        ...cmEditComServerTsjrpcTextReplacements,
        ...cmEditComServerTsjrpcRpPreview,
        ...cmEditComServerTsjrpcRpValidation,
        ...cmEditComServerTsjrpcTakeComSlideChanges,
        ...cmEditComServerTsjrpcAudioUpload,

        removeComSlideChangeMark: modifyCom(
          [AccessRightRule.CmComCorrects, CRUDOperation.U],
          (com, { nameSpacei, strid }) => {
            removeComSlideChangeMarkFromCom(com, nameSpacei, strid);
            return null;
          },
        ),

        rename: modifyCom(AccessRightRule.CmComMain, (com, { value }) => {
          const n = value.replace(makeRegExp('/( -+) /g'), ' — ');

          return simpleUpdateReverse(backLocaleError(BackLocaleKey.CmComRenamed, { v: n }), (com.n = n));
        }),

        setBpM: modifyCom(AccessRightRule.CmComMain, (com, { value }) => {
          const prev = com.bpm;
          const next = (com.bpm = checkIsNil(value) ? null : takeCorrectMetronomeBpm(value));

          return simpleUpdateReverse(backLocaleError(BackLocaleKey.CmComBpmSet), next, { was: prev, new: next });
        }),

        setMeterSize: modifyCom(AccessRightRule.CmComMain, (com, { value }) => {
          const was = cmComMetricNumTitles[com.s ?? 4];
          const next = (com.s = value);

          return simpleUpdateReverse(backLocaleError(BackLocaleKey.CmComMeterSizeSet), next, {
            was,
            new: cmComMetricNumTitles[next],
          });
        }),

        changeLanguage: modifyCom(AccessRightRule.CmComMain, (com, { value }) => {
          const was = com.l == null ? null : cmComLanguages[com.l];
          const next = (com.l = value);

          return simpleUpdateReverse(backLocaleError(BackLocaleKey.CmComLanguageSet), next, {
            was,
            new: cmComLanguages[next],
          });
        }),

        changeDrive: modifyCom(AccessRightRule.CmComMain, (com, { value }, { visitInfo }) => {
          if (!visitInfo) throw '';

          const was = takeDriveTitle(com.d ?? CmComIntensityLevel.Medium, visitInfo.langi);
          const next = (com.d = value);

          return simpleUpdateReverse(backLocaleError(BackLocaleKey.CmComDriveSet), next, {
            was,
            new: takeDriveTitle(next, visitInfo.langi),
          });
        }),

        changeTon: modifyCom(AccessRightRule.CmComMain, (com, { value }) => {
          const was = com.p;
          const next = (com.p = value);

          return simpleUpdateReverse(backLocaleError(BackLocaleKey.CmComTonSet), next, { was, new: next });
        }),

        makeBemoled: modifyCom(AccessRightRule.CmComMain, (com, { value }) =>
          simpleUpdate(
            (com.b = value),
            backLocaleError(value ? BackLocaleKey.CmComMadeFlat : BackLocaleKey.CmComMadeSharp),
          ),
        ),

        changeHidden: modifyCom([AccessRightRule.CmHiddenComs, CRUDOperation.C], (com, { value }) =>
          simpleUpdate(
            (com.hidden = value),
            backLocaleError(value === Bool.True ? BackLocaleKey.CmComHidden : BackLocaleKey.CmComMadePublic),
          ),
        ),

        toggleAudioLink: modifyCom(AccessRightRule.CmComAudio, async (com, { link }) => {
          const prev = com.al ?? [];

          if (prev.some(pLink => pLink === link)) {
            com.al = prev.filter(pLink => pLink !== link);

            return {
              description: backLocaleError(BackLocaleKey.CmComAudioLinkRemoved),
              was: prev,
              new: com.al,
            };
          }

          const key = await takeCmAudioKeyFromLink(link, com.n);
          const isThereInPrev = prev.includes(key);

          com.al = isThereInPrev ? prev.filter(pLink => pLink !== key) : [...prev, key];

          return {
            description: backLocaleError(
              isThereInPrev ? BackLocaleKey.CmComAudioLinkRemoved : BackLocaleKey.CmComAudioLinkAdded,
            ),
            was: prev,
            new: com.al,
          };
        }),

        newCom: async ({ value: newCom }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmCom, CRUDOperation.C)) throw '';

          const texts = newCom.t?.map(textToNormalizedNewlines);
          const incorrects = texts
            ?.map(text =>
              textLinesLengthIncorrects(text, constantsConfigFileStore.getValue().maxAvailableComLineLength),
            )
            .filter(itNNil);

          if (incorrects?.[0]?.errors?.length) throw incorrects[0].errors[0].message;

          const w = Date.now() as CmComWid;

          const com = {
            ...newCom,
            n: newCom.n.replace(makeRegExp('/( -+) /g'), ' — '),
            w,
            m: w,
            t: texts?.map(text => transformToClearText(text)),
            l: newCom.l || Langi.Ru,
            al: await Promise.all((newCom.al ?? []).map(link => takeCmAudioKeyFromLink(link, newCom.n))),
          };

          await db.insert(comDB).values(com);

          cmShareServerTsjrpcMethods.editedCom({ com: stripComSlideChanges(com), mod: w }, null);

          return { value: com.w, description: backLocaleError(BackLocaleKey.CmComCreated, { v: com.n }) };
        },

        remove: modifyCom([AccessRightRule.CmCom, CRUDOperation.D], com =>
          simpleUpdate((com.isRemoved = Bool.True), backLocaleError(BackLocaleKey.CmComDeleted)),
        ),

        bringBackToLife: modifyCom([AccessRightRule.CmCom, CRUDOperation.C], com =>
          simpleUpdate((com.isRemoved = Bool.False), backLocaleError(BackLocaleKey.CmComRestored)),
        ),

        takeRemovedComs: async (_, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmCom, CRUDOperation.C)) throw '';

          return {
            value: (
              await db
                .select({ c: makePgCheckedSelectExportableComSqlRaw({ sc: PgCheckFieldMode.Remove }) })
                .from(comDB)
                .where(eq(comDB.isRemoved, Bool.True))
            ).map(it => it.c),
          };
        },
        destroy: async ({ comw }, { auth }) => {
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmCom, CRUDOperation.C)) throw '';
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmCom, CRUDOperation.R)) throw '';
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmCom, CRUDOperation.U)) throw '';
          if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmCom, CRUDOperation.D)) throw '';

          const whereComw = eq(comDB.w, comw);

          const [com] = await db.select({ n: comDB.n, m: comDB.m, is: comDB.isRemoved }).from(comDB).where(whereComw);

          if (!com) throw backLocaleError(BackLocaleKey.CmComUnknown);
          if (!com.is) throw backLocaleError(BackLocaleKey.CmComMustDeleteFirst);

          await dbDelete(comDB, whereComw);
          clearComSlideChangesDebounce(comw);
          cmShareServerTsjrpcMethods.editedCom(
            {
              com: {
                w: comw,
                m: com.m,
                n: com.n,
                l: Langi.Ru,
                t: [],
                c: [],
                isRemoved: Bool.True,
              },
              mod: com.m,
            },
            null,
          );

          return { value: com.n, description: backLocaleError(BackLocaleKey.CmComDestroyed, { v: com.n }) };
        },
      },
    });
  }
})();

export * from './lib/modifiers';

const takeDriveTitle = (level: CmComIntensityLevel, langi: Langi) =>
  takeBaseLocaleDict(langi)[BaseLocaleKey.CmIntensityTitle][level];

const simpleUpdate = (_result: unknown, description: string, diff?: TSJRPCFeedbackDiff): TSJRPCFeedbackEntry => ({
  description,
  ...diff,
});
const simpleUpdateReverse = (
  description: string,
  _result: unknown,
  diff?: TSJRPCFeedbackDiff,
): TSJRPCFeedbackEntry => ({ description, ...diff });
