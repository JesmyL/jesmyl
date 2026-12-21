import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CmComWidZero } from 'shared/api';
import { useCmEditorComSlideChanges } from './useCmEditorComSlideChanges';

const state = vi.hoisted(() => ({
  calls: 0,
  raw: null as unknown,
  fail: false,
}));

vi.mock('./cm-editor.tsjrpc.methods', () => ({
  cmEditComClientTsjrpcMethods: {
    takeComSlideChanges: async () => {
      state.calls++;
      if (state.fail) throw 'NoAccess';
      return state.raw;
    },
  },
}));

beforeEach(() => {
  state.calls = 0;
  state.raw = null;
  state.fail = false;
});

describe('useCmEditorComSlideChanges', () => {
  it('normalizes fetched marks and refetches when the com changes', async () => {
    state.raw = { 0: { w1l0: { t: 'old', x: 'Old', au: 7 } } };

    const { result, rerender } = renderHook(
      ({ mod }) => useCmEditorComSlideChanges(CmComWidZero, mod, true),
      { initialProps: { mod: 1 } },
    );

    await waitFor(() => expect(result.current).toEqual({ 0: { w1l0: { t: 'old', x: 'Old', au: 7 } } }));

    state.raw = { 0: { w1l0: { t: 'old', x: 'Old', au: 8 } } };
    rerender({ mod: 2 });

    await waitFor(() => expect(state.calls).toBe(2));
    await waitFor(() => expect(result.current?.[0]?.w1l0?.au).toBe(8));
  });

  it('does not fetch without read access', () => {
    const { result } = renderHook(() => useCmEditorComSlideChanges(CmComWidZero, 1, false));

    expect(result.current).toBeNull();
    expect(state.calls).toBe(0);
  });

  it('keeps no marks when the request fails', async () => {
    state.fail = true;

    const { result } = renderHook(() => useCmEditorComSlideChanges(CmComWidZero, 1, true));

    await waitFor(() => expect(state.calls).toBe(1));
    expect(result.current).toBeNull();
  });
});
