import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerFrontErrorAndCheckDuplicate } from './frontErrorReport.utils';

describe('registerFrontErrorAndCheckDuplicate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    history.replaceState({}, '', '/');
  });

  it('suppresses the identical error for 10 minutes and passes it afterwards', () => {
    expect(registerFrontErrorAndCheckDuplicate('boom', 'stack-1')).toBe(false);
    vi.advanceTimersByTime(9 * 60 * 1000);
    expect(registerFrontErrorAndCheckDuplicate('boom', 'stack-1')).toBe(true);
    vi.advanceTimersByTime(60 * 1000);
    expect(registerFrontErrorAndCheckDuplicate('boom', 'stack-1')).toBe(false);
  });

  it('treats a different message or stack as a fresh error', () => {
    expect(registerFrontErrorAndCheckDuplicate('first', 'stack-1')).toBe(false);
    expect(registerFrontErrorAndCheckDuplicate('second', 'stack-1')).toBe(false);
    expect(registerFrontErrorAndCheckDuplicate('first', 'stack-2')).toBe(false);
  });

  it('treats the same message and stack on a different url as a fresh error', () => {
    expect(registerFrontErrorAndCheckDuplicate('url-boom', 'stack-1')).toBe(false);
    history.replaceState({}, '', '/other-page');
    expect(registerFrontErrorAndCheckDuplicate('url-boom', 'stack-1')).toBe(false);
  });

  it('prunes entries older than 10 minutes from the store', () => {
    const deleteSpy = vi.spyOn(Map.prototype, 'delete');
    expect(registerFrontErrorAndCheckDuplicate('stale', 'stack-1')).toBe(false);

    vi.advanceTimersByTime(10 * 60 * 1000);
    expect(registerFrontErrorAndCheckDuplicate('fresh', 'stack-1')).toBe(false);

    expect(deleteSpy).toHaveBeenCalledWith(JSON.stringify(['stale', 'stack-1', location.href]));
  });
});
