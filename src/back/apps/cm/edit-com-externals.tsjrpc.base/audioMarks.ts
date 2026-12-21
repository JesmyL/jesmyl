import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { throwIfNoUserAccessRight } from 'back/complect/throwIfNoUserAccessRight';
import { comDB } from 'back/drizzle.schema';
import { db, dbUpdate } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import {
  CmAudioTail,
  CmComAudioMarkPack,
  CmComAudioMarkPackTimeZero,
  CmComAudioMarkSelector,
  CmComOrderWid,
  CmComWid,
} from 'shared/api';
import { CmEditComExternalsTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-externals.tsjrpc.model';
import { makeRegExp } from 'regexpert';
import { extractNumber, itNumSort } from 'shared/utils';
import { CRUDOperation } from 'shared/utils/index/utils';
import { takeFlatCmComAudioMarkPack } from 'shared/utils/cm/com/takeFlatCmComAudioMarkPack.utils';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import { checkIsArray, checkIsNil, checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { forEachObjectEntries, objectEntries, objectKeys, objectLength } from 'shared/utils/object.utils';

export const cmEditComExternalsTsjrpcAudioMarks = {
  updateAudioMarks_v2: async (args, { auth }) => {
    const comw = args.comw;
    let description: string | null = null;

    const retPack: CmComAudioMarkPack = {};
    const packEntries = objectEntries('marks' in args ? args.marks : { [args.src]: { [args.time]: args.sel } });
    const comMarks =
      takeFlatCmComAudioMarkPack(
        (await db.select({ am: comDB.am }).from(comDB).where(eq(comDB.w, comw)).limit(1)).at(0)?.am,
      ) ?? {};

    const requiredOperations = new Set<CRUDOperation>();

    for (const [src, newPack] of packEntries) {
      if (!newPack) continue;

      const existingMarks = comMarks[src];

      for (const [time, selector] of objectEntries(newPack)) {
        if (checkIsNil(selector)) {
          requiredOperations.add(CRUDOperation.D);
          continue;
        }

        const existingSelector = existingMarks?.[takeCmComAudioMarkPackTimeKey(time)];

        requiredOperations.add(
          checkIsNotNil(existingSelector) && existingSelector !== '' ? CRUDOperation.U : CRUDOperation.C,
        );
      }
    }

    if (
      requiredOperations.size &&
      (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComAudioMarks, [...requiredOperations]))
    )
      throw '';

    for (const [src, newPack] of packEntries) {
      if (!newPack) continue;

      let firstOrdw: NonNullable<CmComAudioMarkPack[CmAudioTail]> | nil = null;
      const zeroKey = takeCmComAudioMarkPackTimeKey(CmComAudioMarkPackTimeZero);

      if (checkIsNil(comMarks[src])) {
        description = backLocaleError(BackLocaleKey.CmAudioMarksPackCreated, { s: src });

        const comTiny = (
          await db
            .select({ n: comDB.n, o: comDB.o })
            .from(comDB)
            .where(eq(comDB.w, extractNumber(comw)))
            .limit(1)
        ).at(0);

        if (comTiny) {
          description = backLocaleError(BackLocaleKey.CmAudioMarksPackCreatedWithCom, { s: src, n: comTiny.n });
          const ordw = comTiny.o?.[0].w;

          if (checkIsNotNil(ordw)) {
            const isFirstSlideMark = objectEntries(newPack).some(([, selector]) =>
              isAudioMarkSelectorOnFirstSlide(selector, ordw),
            );

            const firstSelector: CmComAudioMarkSelector = isFirstSlideMark ? '' : [ordw];
            firstOrdw = { [CmComAudioMarkPackTimeZero]: firstSelector };
          }
        }
      }

      const srcPackMarks = comMarks[src] ?? firstOrdw ?? {};

      srcPackMarks[zeroKey] ??= '';

      objectEntries(newPack).forEach(([time, selector]) => {
        const markKey = takeCmComAudioMarkPackTimeKey(time);

        if (checkIsNil(selector)) {
          delete srcPackMarks[markKey];
          return;
        }

        srcPackMarks[markKey] = selector;
      });

      const sortedMarksPack: CmComAudioMarkPack[CmAudioTail] = (retPack[src] = {});

      objectKeys(srcPackMarks)
        .map(timeKey => [timeKey, extractNumber(timeKey)] as const)
        .sort((left, right) => itNumSort(left[1], right[1]))
        .forEach(([timeKey]) => {
          sortedMarksPack[timeKey] = srcPackMarks[timeKey];
        });
    }

    const marks = await updateComPack(comw, { ...comMarks, ...retPack });

    return { value: { marks, comw }, description };
  },

  changeAudioMarkTime_v1: async ({ newTime, src, time, comw }, { auth }) => {
    if (await throwIfNoUserAccessRight(auth, AccessRightRule.CmComAudioMarks, CRUDOperation.U)) throw '';

    const comMarks =
      takeFlatCmComAudioMarkPack(
        (await db.select({ am: comDB.am }).from(comDB).where(eq(comDB.w, comw)).limit(1)).at(0)?.am,
      ) ?? {};
    const linkMarks = comMarks[src];

    if (checkIsNil(linkMarks)) return { value: null };

    const newTimeKey = takeCmComAudioMarkPackTimeKey(newTime);
    const timeKey = takeCmComAudioMarkPackTimeKey(time);

    if (checkIsNotNil(linkMarks[newTimeKey])) throw backLocaleError(BackLocaleKey.CmAudioMarkTimeExists);

    linkMarks[newTimeKey] = linkMarks[timeKey];
    delete linkMarks[timeKey];

    const sortedMarksPack: CmComAudioMarkPack[CmAudioTail] = {};

    objectKeys(linkMarks)
      .map(timeKey => [timeKey, extractNumber(timeKey)] as const)
      .sort((left, right) => itNumSort(left[1], right[1]))
      .forEach(([timeKey]) => {
        sortedMarksPack[timeKey] = linkMarks[timeKey];
      });

    const marks = await updateComPack(comw, { ...comMarks, [src]: sortedMarksPack });

    return { value: { marks, comw } };
  },
} satisfies ServerTsjrpcSatisfy<CmEditComExternalsTsjrpcModel>;

const updateComPack = async (comw: CmComWid, sortedMarksPack: CmComAudioMarkPack) => {
  forEachObjectEntries(sortedMarksPack, (src, marks) => {
    if (objectLength(marks) < 2) delete sortedMarksPack[src];
  });

  const am = !objectLength(sortedMarksPack) ? null : sortedMarksPack;

  await dbUpdate(comDB, { am, amMod: Date.now() }, eq(comDB.w, comw));
  return am;
};

const isAudioMarkSelectorOnFirstSlide = (selector: CmComAudioMarkSelector | nil, ordw: CmComOrderWid) => {
  if (checkIsArray(selector)) {
    const [selectorOrdw, linei, repeati, samei] = selector;

    return selectorOrdw === ordw && !linei && !repeati && !samei;
  }

  const match = checkIsString(selector) ? selector.match(makeRegExp('/^w(\\d+)l0$/')) : null;

  return checkIsNotNil(match) && +match[1] === ordw;
};
