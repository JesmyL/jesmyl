import { PgDialect } from 'drizzle-orm/pg-core';
import { describe, expect, it, vi } from 'vitest';
import { PgCheckFieldMode } from '.';
import { makePgCheckedSelectExportableComSqlRaw } from './com.selectors';

vi.mock('back/drizzle/drizzle.db', () => ({
  db: { execute: async () => [] },
}));

describe('makePgCheckedSelectExportableComSqlRaw', () => {
  it('strips sc when it is null and keeps the full object otherwise', () => {
    const query = new PgDialect().sqlToQuery(makePgCheckedSelectExportableComSqlRaw());
    const compactSql = query.sql.replace(/\s+/g, '');

    expect(compactSql).toContain(`||(CASEWHEN"sc"ISNULLTHEN'{}'::jsonbELSEjsonb_build_object('sc',"sc")END)`);
  });

  it('omits sc from client delivery rows when forced removal is requested', () => {
    const query = new PgDialect().sqlToQuery(
      makePgCheckedSelectExportableComSqlRaw({
        am: PgCheckFieldMode.Remove,
        amp: PgCheckFieldMode.Remove,
        sc: PgCheckFieldMode.Remove,
      }),
    );

    expect(query.sql).not.toContain(`'sc'`);
  });
});
