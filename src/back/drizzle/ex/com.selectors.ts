import { db } from 'back/drizzle/drizzle.db';
import { eq } from 'drizzle-orm';
import { CmComIntensityLevel, CmComWid, Langi } from 'shared/api';
import { Bool } from 'shared/enums';
import { CmComMetricNum } from 'shared/model/cm/com-metric-nums';
import { makePgCheckedSelectSqlRaw, PgCheckFieldMode } from '.';
import { comDB } from '../schema';

/**
 * Значения по умолчанию для экспортируемой композиции: при push поля, совпадающие с этими значениями,
 * не записываются в БД, чтобы не затирать осмысленные данные пустыми.
 */
export const exportableComDefaults = {
  l: Langi.Ru,
  s: CmComMetricNum.Four,
  d: CmComIntensityLevel.Medium,
  al: [],
  amp: {},
  nl: [],
  c1: [],
  b: Bool.False,
  hidden: Bool.False,
  bpm: 0,
  p: 0,
} as const;

export const makePgCheckedSelectExportableComSqlRaw = <Adds extends Parameters<typeof makePgCheckedSelectSqlRaw>[1]>(
  adds?: Adds,
) =>
  makePgCheckedSelectSqlRaw(comDB, {
    l: `=${Langi.Ru}`,
    s: `=${CmComMetricNum.Four}`,
    d: `=${CmComIntensityLevel.Medium}`,
    al: `len=0`,
    nl: `len=0`,
    rp: `len=0`,
    c1: `len=0`,
    amp: `len=0`,
    b: `=${Bool.False}`,
    hidden: `=${Bool.False}`,
    bpm: `=0`,
    p: `=0`,

    isRemoved: PgCheckFieldMode.Remove,
    id: PgCheckFieldMode.Remove,
    visits: PgCheckFieldMode.Remove,

    am: PgCheckFieldMode.RemoveIfNull,
    amMod: PgCheckFieldMode.Remove,
    sc: PgCheckFieldMode.RemoveIfNull,

    ...adds,
  });

export const selectPgCheckedExportableCom = async (
  comw: CmComWid,
  adds?: Parameters<typeof makePgCheckedSelectSqlRaw>[1],
) =>
  (
    await db
      .select({ c: makePgCheckedSelectExportableComSqlRaw(adds) })
      .from(comDB)
      .where(eq(comDB.w, comw))
      .limit(1)
  ).at(0)?.c;
