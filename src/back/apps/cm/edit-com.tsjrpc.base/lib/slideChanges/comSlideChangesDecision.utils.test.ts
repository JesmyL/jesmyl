import { describe, expect, it } from 'vitest';
import { isComSlideChangesPushNeeded } from './comSlideChangesDecision.utils';

describe('isComSlideChangesPushNeeded', () => {
  it('silently ends the cycle when there are neither marks nor errors', () => {
    expect(isComSlideChangesPushNeeded(0, 0)).toBe(false);
  });

  it('pushes when there are slide-change marks', () => {
    expect(isComSlideChangesPushNeeded(1, 0)).toBe(true);
  });

  it('pushes when the error scan found errors', () => {
    expect(isComSlideChangesPushNeeded(0, 2)).toBe(true);
  });

  it('pushes when both marks and errors exist', () => {
    expect(isComSlideChangesPushNeeded(3, 4)).toBe(true);
  });
});
