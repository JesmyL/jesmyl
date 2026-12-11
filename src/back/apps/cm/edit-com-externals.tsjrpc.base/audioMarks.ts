import { backLocaleError } from 'back/locales/back';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { ServerTsjrpcSatisfy } from 'back/complect/model/tsjrpc.satisfy';
import { comDB } from 'back/drizzle.schema';
import { db, dbUpdate } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import {
  CmAudioSrc,
  CmAudioTail,
  CmComAudioMarkEditPack,
  CmComAudioMarkEditPackValue,
  CmComAudioMarkPack,
  CmComAudioMarkPackTime,
  CmComAudioMarkPackTimeZero,
  CmComAudioMarkSelector,
  CmComOrderWid,
  CmComWid,
} from 'shared/api';
import { CmEditComExternalsTsjrpcModel } from 'shared/api/tsjrpc/cm/edit-com-externals.tsjrpc.model';
import { makeRegExp } from 'regexpert';
import { extractNumber, itNumSort } from 'shared/utils';
import { parseCmComAudioMarkPack } from 'shared/utils/cm/com/parseCmComAudioMarkPack.utils';
import { takeLegacyCmComAudioMarkPack } from 'shared/utils/cm/com/takeLegacyCmComAudioMarkPack.utils';
import { checkIsArray, checkIsNil, checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { forEachObjectEntries, objectEntries, objectKeys, objectLength } from 'shared/utils/object.utils';

type EditMarksPack = CmComAudioMarkEditPack[CmComWid];
type EditSrcMarks = PRecord<SKey<CmComAudioMarkPackTime>, CmComAudioMarkEditPackValue>;
type LegacyEditPack = SPRecord<CmAudioSrc, PRecord<SKey<CmComAudioMarkPackTime>, CmComAudioMarkSelector | null>>;

const parseLegacyEditPack = (args: {
  src: CmAudioTail;
  time: CmComAudioMarkPackTime;
  sel: CmComAudioMarkSelector | null;
}): EditMarksPack => ({ [args.src]: { [args.time]: checkIsNil(args.sel) ? null : { sel: args.sel, ns: null } } });

const parseLegacyMarksPack = (marks: LegacyEditPack): EditMarksPack => {
  const parsed: EditMarksPack = {};

  forEachObjectEntries(marks, (src, srcMarks) => {
    if (checkIsNil(srcMarks)) return;

    const parsedSrcMarks: EditSrcMarks = {};

    forEachObjectEntries(srcMarks, (time, sel) => {
      parsedSrcMarks[time] = checkIsNil(sel) ? null : { sel, ns: null };
    });

    parsed[src] = parsedSrcMarks;
  });

  return parsed;
};

const applyAudioMarks = async (comw: CmComWid, newPack: EditMarksPack) => {
  let description: string | null = null;

  const retPack: CmComAudioMarkPack = {};
  const packEntries = objectEntries(newPack);
  const comRow = (await db.select({ am: comDB.am }).from(comDB).where(eq(comDB.w, comw)).limit(1)).at(0);
  const comMarks = parseCmComAudioMarkPack(comRow?.am) ?? {};

  for (const [src, newPackMarks] of packEntries) {
    if (!newPackMarks) continue;

    let firstOrdw: CmComAudioMarkPack[CmAudioTail] | nil = null;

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
          const isFirstSlideMark = objectEntries(newPackMarks).some(
            ([, value]) => checkIsNotNil(value) && isAudioMarkSelectorOnFirstSlide(value.sel, ordw),
          );

          firstOrdw = { [CmComAudioMarkPackTimeZero]: { sel: isFirstSlideMark ? '' : [ordw], ns: null } };
        }
      }
    }

    const srcPackMarks = comMarks[src] ?? firstOrdw ?? {};

    srcPackMarks[CmComAudioMarkPackTimeZero] ??= { sel: '', ns: null };

    objectEntries(newPackMarks).forEach(([time, value]) => {
      if (checkIsNil(value)) {
        delete srcPackMarks[time];
        return;
      }

      let timeScalar = +time;
      if (timeScalar === 0.11) timeScalar = 0;

      timeScalar = +timeScalar.toFixed(2);

      srcPackMarks[timeScalar as CmComAudioMarkPackTime] = value;
    });

    const sortedMarksPack: CmComAudioMarkPack[CmAudioTail] = (retPack[src] = {});

    objectKeys(srcPackMarks)
      .map(extractNumber)
      .sort(itNumSort)
      .forEach(time => (sortedMarksPack[time] = srcPackMarks[time]));
  }

  const marks = await updateComPack(comw, { ...comMarks, ...retPack });

  return { value: { marks, comw }, description };
};

type ChangeAudioMarkTimeArgs = {
  src: CmAudioTail;
  time: CmComAudioMarkPackTime;
  newTime: CmComAudioMarkPackTime;
  comw: CmComWid;
};

const changeAudioMarkTime = async ({ newTime, src, time, comw }: ChangeAudioMarkTimeArgs) => {
  const comRow = (await db.select({ am: comDB.am }).from(comDB).where(eq(comDB.w, comw)).limit(1)).at(0);
  const comMarks = parseCmComAudioMarkPack(comRow?.am) ?? {};
  const linkMarks = comMarks[src];

  if (checkIsNil(linkMarks)) return null;
  if (checkIsNotNil(linkMarks[newTime])) throw backLocaleError(BackLocaleKey.CmAudioMarkTimeExists);

  linkMarks[newTime] = linkMarks[time];
  delete linkMarks[time];

  const sortedMarksPack: CmComAudioMarkPack[CmAudioTail] = {};

  objectKeys(linkMarks)
    .map(extractNumber)
    .sort(itNumSort)
    .forEach(time => (sortedMarksPack[time] = linkMarks[time]));

  const marks = await updateComPack(comw, { ...comMarks, [src]: sortedMarksPack });

  return { marks, comw };
};

export const cmEditComExternalsTsjrpcAudioMarks = {
  updateAudioMarks_v2: async args => {
    const { value, description } = await applyAudioMarks(
      args.comw,
      'marks' in args ? parseLegacyMarksPack(args.marks) : parseLegacyEditPack(args),
    );

    return { value: { ...value, marks: takeLegacyCmComAudioMarkPack(value.marks) }, description };
  },

  updateAudioMarks_v3: async args =>
    applyAudioMarks(args.comw, 'marks' in args ? args.marks : { [args.src]: { [args.time]: args.sel } }),

  changeAudioMarkTime_v1: async args => {
    const value = await changeAudioMarkTime(args);

    return { value: value && { ...value, marks: takeLegacyCmComAudioMarkPack(value.marks) } };
  },

  changeAudioMarkTime_v2: async args => ({ value: await changeAudioMarkTime(args) }),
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
