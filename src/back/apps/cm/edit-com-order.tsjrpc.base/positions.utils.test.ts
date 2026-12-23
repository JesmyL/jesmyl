import { describe, expect, it } from 'vitest';
import { CmComOrderWid, IExportableOrder } from 'shared/api';
import { clearEmptyPositionsPack, copyPositions } from './positions.utils';

describe('copyPositions', () => {
  it('returns null for a nil pack', () => {
    expect(copyPositions(null)).toBeNull();
    expect(copyPositions(undefined)).toBeNull();
  });

  it('copies lines and keeps nil lines', () => {
    const source: (number[] | nil)[] = [[1, 2], null, []];
    const copied = copyPositions(source);

    expect(copied).toEqual([[1, 2], null, []]);
    expect(copied).not.toBe(source);
    expect(copied?.[0]).not.toBe(source[0]);

    source[0]?.push(3);
    expect(copied?.[0]).toEqual([1, 2]);
  });
});

describe('clearEmptyPositionsPack', () => {
  it('does nothing when the pack is absent', () => {
    const leadOrd = { w: 1 as CmComOrderWid } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd);

    expect('_p' in leadOrd).toBe(false);
  });

  it('pops trailing nil and empty-array entries by default', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [[[1]], [], null] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd);

    expect(leadOrd._p).toEqual([[[1]]]);
  });

  it('keeps non-trailing empty entries and stops at a non-empty pack', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [null, [[1]], null, []] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd);

    expect(leadOrd._p).toEqual([null, [[1]]]);
  });

  it('pops only trailing nil entries when empty arrays are kept', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [[[1]], [], null] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd, true);

    expect(leadOrd._p).toEqual([[[1]], []]);
  });

  it('keeps a fresh trailing empty array when empty arrays are kept', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [[[1]], []] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd, true);

    expect(leadOrd._p).toEqual([[[1]], []]);
  });

  it('deletes _p when every entry is removed', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [null, []] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd);

    expect('_p' in leadOrd).toBe(false);
  });

  it('deletes _p when a kept-empty-arrays pack contains only nils', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [null] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd, true);

    expect('_p' in leadOrd).toBe(false);
  });

  it('deletes _p for an empty pack', () => {
    const leadOrd = { w: 1 as CmComOrderWid, _p: [] } as IExportableOrder;

    clearEmptyPositionsPack(leadOrd);

    expect('_p' in leadOrd).toBe(false);
  });
});
