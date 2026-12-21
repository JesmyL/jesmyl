import { SQL } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CmComWidZero } from 'shared/api';
import { Bool } from 'shared/enums';
import { evaluateComSlideChanges } from './evaluateComSlideChanges';

const state = vi.hoisted(() => {
  const state: { row: { w: number; sc: unknown } | null; updates: { set: unknown; where: SQL }[] } = {
    row: null,
    updates: [],
  };
  return state;
});

vi.mock('back/drizzle/drizzle.db', () => ({
  db: { execute: async () => [] },
  dbUpdate: async (_schema: unknown, set: unknown, where: SQL) => {
    state.updates.push({ set, where });
  },
}));

vi.mock('back/drizzle/ex/com.selectors', () => ({
  selectPgCheckedExportableCom: async () => state.row,
}));

vi.mock('./sendComSlideChangesPush', () => ({
  sendComSlideChangesPush: async () => {},
}));

vi.mock('./takeComSlideChangesErrorsCount.utils', () => ({
  takeComSlideChangesErrorsCount: () => 0,
}));

beforeEach(() => {
  state.row = null;
  state.updates = [];
});

describe('evaluateComSlideChanges', () => {
  it('writes the sent flag guarded by the unchanged dl anchor', async () => {
    state.row = { w: 14, sc: { dl: 1000 } };

    await evaluateComSlideChanges(CmComWidZero);

    expect(state.updates).toHaveLength(1);
    const update = state.updates[0];

    expect(update.set).toEqual({ sc: { dl: 1000, sh: Bool.True } });

    const query = new PgDialect().sqlToQuery(update.where);
    expect(query.sql).toContain(`->>'dl' =`);
    expect(query.params).toEqual([CmComWidZero, '1000']);
  });

  it('skips the write when the cycle is already sent', async () => {
    state.row = { w: 14, sc: { dl: 1000, sh: Bool.True } };

    await evaluateComSlideChanges(CmComWidZero);

    expect(state.updates).toEqual([]);
  });

  it('skips the write when there is no dl anchor', async () => {
    state.row = { w: 14, sc: {} };

    await evaluateComSlideChanges(CmComWidZero);

    expect(state.updates).toEqual([]);
  });
});
