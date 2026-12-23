import { describe, expect, it } from 'vitest';
import { CmComOrder } from 'shared/const/cm/order/Order';

const makeOrd = (me: object = {}) => new CmComOrder({ top: { w: 1 }, header: () => '', ...me } as never, null as never);

const ownP = [[1]];
const watchP = [[2]];
const targetP = [[3]];
const leadP = [[4]];

describe('CmComOrder.positions', () => {
  it('resolves anchorInheritPlus only from its own top.p', () => {
    const leadOrd = makeOrd({ source: { top: { _p: [leadP] } } });
    const ord = makeOrd({
      isAnchorInheritPlus: true,
      anchorInheritIndex: 0,
      leadOrd,
      source: { top: { p: ownP } },
      watchOrd: makeOrd({ source: { top: { p: watchP } } }),
      targetOrd: makeOrd({ source: { top: { p: targetP } } }),
    });

    expect(ord.positions).toBe(ownP);
  });

  it('returns null for anchorInheritPlus without own top.p even when its lead slot exists', () => {
    const leadOrd = makeOrd({ source: { top: { _p: [leadP] } } });
    const ord = makeOrd({
      isAnchorInheritPlus: true,
      anchorInheritIndex: 0,
      leadOrd,
      source: { top: {} },
      watchOrd: makeOrd({ source: { top: { p: watchP } } }),
      targetOrd: makeOrd({ source: { top: { p: targetP } } }),
    });

    expect(ord.positions).toBeNull();
  });

  it('reads an anchor continuation positions from leadOrd._p[inhi]', () => {
    const leadOrd = makeOrd({ source: { top: { _p: [leadP] } } });
    const ord = makeOrd({
      isAnchorInherit: true,
      anchorInheritIndex: 0,
      leadOrd,
      source: { top: { p: ownP } },
      watchOrd: makeOrd({ source: { top: { p: watchP } } }),
      targetOrd: makeOrd({ source: { top: { p: targetP } } }),
    });

    expect(ord.positions).toBe(leadP);
  });

  it('keeps an empty anchor continuation override over the inheritance chain', () => {
    const emptyPack: (number[] | nil)[] = [];
    const leadOrd = makeOrd({ source: { top: { _p: [emptyPack] } } });
    const ord = makeOrd({
      isAnchorInherit: true,
      anchorInheritIndex: 0,
      leadOrd,
      source: { top: { p: ownP } },
      watchOrd: makeOrd({ source: { top: { p: watchP } } }),
      targetOrd: makeOrd({ source: { top: { p: targetP } } }),
    });

    expect(ord.positions).toBe(emptyPack);
  });

  it('falls back to watchOrd, own p and target when the lead _p slot is nil', () => {
    const leadOrd = makeOrd({ source: { top: { _p: [null] } } });
    const watchOrd = makeOrd({ source: { top: { p: watchP } } });
    const targetOrd = makeOrd({ source: { top: { p: targetP } } });

    expect(
      makeOrd({
        isAnchorInherit: true,
        anchorInheritIndex: 0,
        leadOrd,
        source: { top: { p: ownP } },
        watchOrd,
        targetOrd,
      }).positions,
    ).toBe(watchP);
    expect(
      makeOrd({
        isAnchorInherit: true,
        anchorInheritIndex: 0,
        leadOrd,
        source: { top: { p: ownP } },
        targetOrd,
      }).positions,
    ).toBe(ownP);
    expect(
      makeOrd({
        isAnchorInherit: true,
        anchorInheritIndex: 0,
        leadOrd,
        source: { top: {} },
        targetOrd,
      }).positions,
    ).toBe(targetP);
  });

  it('falls back when the lead _p slot is absent', () => {
    expect(
      makeOrd({
        isAnchorInherit: true,
        anchorInheritIndex: 0,
        leadOrd: makeOrd({ source: { top: { _p: [] } } }),
        watchOrd: makeOrd({ source: { top: { p: watchP } } }),
      }).positions,
    ).toBe(watchP);
    expect(
      makeOrd({
        isAnchorInherit: true,
        anchorInheritIndex: 0,
        watchOrd: makeOrd({ source: { top: { p: watchP } } }),
      }).positions,
    ).toBe(watchP);
  });

  it('reads an anchor own p and falls back to its target p', () => {
    const targetOrd = makeOrd({ source: { top: { p: targetP } } });

    expect(
      makeOrd({
        isAnchor: true,
        source: { top: { p: ownP } },
        targetOrd,
      }).positions,
    ).toBe(ownP);
    expect(
      makeOrd({
        isAnchor: true,
        source: { top: {} },
        targetOrd,
      }).positions,
    ).toBe(targetP);
    expect(
      makeOrd({
        isAnchor: true,
        source: { top: {} },
      }).positions,
    ).toBeNull();
  });
});
