import { backLocaleError } from 'back/locales/back';
import { comDB } from 'back/drizzle.schema';
import { db } from 'back/drizzle/drizzle.db';
import { tinyMakerGenerator } from 'back/drizzle/ex/tinyMaker';
import { ComId } from 'back/drizzle/schema/com';
import { and, eq, lt } from 'drizzle-orm';
import { IExportableCom } from 'shared/api';
import { Bool } from 'shared/enums';
import { BackLocaleKey } from 'shared/model/+locale/_BackLocaleKey';
import { takeCorrectComNumber } from 'shared/utils/cm/com/takeCorrectComNumber';

const selectDict = { n: comDB.n, al: comDB.al, w: comDB.w, hidden: comDB.hidden, id: comDB.id };

export const [takeComwTiny, resetComwTiny] = tinyMakerGenerator(
  0 as never as Pick<IExportableCom, keyof OmitOwn<typeof selectDict, 'id'>> & { i: number; id: ComId },
  'w',
  backLocaleError(BackLocaleKey.CmComNotFound),
  async mkSimpleWhere => (await db.select(selectDict).from(comDB).where(mkSimpleWhere(comDB)).limit(1)).at(0),
  async (tiny, comw) => {
    const hidden = tiny.hidden ?? Bool.False;
    const count = await db.$count(
      comDB,
      and(eq(comDB.isRemoved, Bool.False), eq(comDB.hidden, hidden), lt(comDB.w, comw)),
    );

    return {
      ...tiny,
      i: hidden === Bool.True ? count : takeCorrectComNumber(count),
    };
  },
  key => key in selectDict,
);
