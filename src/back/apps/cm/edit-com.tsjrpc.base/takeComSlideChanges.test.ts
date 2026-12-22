import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CmComWidZero } from 'shared/api';
import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { CRUDOperation } from 'shared/utils/index/utils';
import { cmEditComServerTsjrpcTakeComSlideChanges } from './takeComSlideChanges';

const state = vi.hoisted(() => ({
  isHolder: true,
  row: null as { sc?: unknown } | null,
  selectorCalls: 0,
  accessCalls: [] as unknown[][],
}));

vi.mock('back/complect/throwIfNoUserAccessRight', () => ({
  throwIfNoUserAccessRight: async (...args: unknown[]) => {
    state.accessCalls.push(args);
    if (!state.isHolder) throw 'NoAccess';
    return false;
  },
}));

vi.mock('back/drizzle/ex/com.selectors', () => ({
  selectPgCheckedExportableCom: async () => {
    state.selectorCalls++;
    return state.row;
  },
}));

vi.mock('back/locales/back', () => ({
  backLocaleError: (key: unknown) => `error:${String(key)}`,
}));

const tool = { client: null, auth: undefined, visitInfo: undefined };
const sc = { 0: { '1l2w3': { t: 'old', x: 'Old', au: 7 } } };

beforeEach(() => {
  state.isHolder = true;
  state.row = { sc };
  state.selectorCalls = 0;
  state.accessCalls = [];
});

const takeComSlideChanges = () =>
  cmEditComServerTsjrpcTakeComSlideChanges.takeComSlideChanges({ comw: CmComWidZero }, tool);

describe('takeComSlideChanges', () => {
  it('returns the raw sc only for CmComCorrects readers', async () => {
    const result = await takeComSlideChanges();

    expect(result).toEqual({ value: sc });
    expect(state.accessCalls[0]).toEqual([undefined, AccessRightRule.CmComCorrects, CRUDOperation.R]);
  });

  it('rejects without CmComCorrects read access and skips the com row', async () => {
    state.isHolder = false;

    await expect(takeComSlideChanges()).rejects.toBe('NoAccess');
    expect(state.selectorCalls).toBe(0);
  });

  it('returns null when the com has no marks', async () => {
    state.row = {};

    expect(await takeComSlideChanges()).toEqual({ value: null });
  });

  it('throws when the com row does not exist', async () => {
    state.row = null;

    await expect(takeComSlideChanges()).rejects.toContain('error:');
  });
});
