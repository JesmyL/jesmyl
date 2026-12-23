import { describe, expect, it } from 'vitest';
import { isCmOrderApplikaturaLink } from './isOrderLink';
import { takeCmOrderApplikaturaForeignAps } from './takeForeignAps';

const makeOrd = (me: object) => ({ me }) as never;

describe('isCmOrderApplikaturaLink', () => {
  it('treats an anchor as a link', () => {
    expect(isCmOrderApplikaturaLink(makeOrd({ isAnchor: true }))).toBe(true);
  });

  it('treats an anchor continuation as a link', () => {
    expect(isCmOrderApplikaturaLink(makeOrd({ isAnchorInherit: true }))).toBe(true);
  });

  it('does not treat an anchor-inherit-plus order as a link', () => {
    expect(isCmOrderApplikaturaLink(makeOrd({ isAnchorInheritPlus: true }))).toBe(false);
  });

  it('does not treat a plain order as a link', () => {
    expect(isCmOrderApplikaturaLink(makeOrd({}))).toBe(false);
  });
});

describe('takeCmOrderApplikaturaForeignAps', () => {
  it('takes an anchor foreign positions from its target', () => {
    const positions = [[1]];

    expect(takeCmOrderApplikaturaForeignAps(makeOrd({ isAnchor: true, targetOrd: { positions } }))).toBe(positions);
  });

  it('takes an anchor continuation foreign positions through the watch chain', () => {
    const watchPositions = [[1]];
    const ownPositions = [[2]];
    const targetPositions = [[3]];

    expect(
      takeCmOrderApplikaturaForeignAps(
        makeOrd({
          isAnchorInherit: true,
          watchOrd: { positions: watchPositions },
          source: { top: { p: ownPositions } },
          targetOrd: { positions: targetPositions },
        }),
      ),
    ).toBe(watchPositions);

    expect(
      takeCmOrderApplikaturaForeignAps(
        makeOrd({
          isAnchorInherit: true,
          source: { top: { p: ownPositions } },
          targetOrd: { positions: targetPositions },
        }),
      ),
    ).toBe(ownPositions);

    expect(
      takeCmOrderApplikaturaForeignAps(
        makeOrd({
          isAnchorInherit: true,
          targetOrd: { positions: targetPositions },
        }),
      ),
    ).toBe(targetPositions);
  });

  it('ignores anchor-inherit-plus and plain orders', () => {
    expect(
      takeCmOrderApplikaturaForeignAps(
        makeOrd({
          isAnchorInheritPlus: true,
          watchOrd: { positions: [[1]] },
          source: { top: { p: [[2]] } },
        }),
      ),
    ).toBeNull();
    expect(takeCmOrderApplikaturaForeignAps(makeOrd({}))).toBeNull();
  });
});
