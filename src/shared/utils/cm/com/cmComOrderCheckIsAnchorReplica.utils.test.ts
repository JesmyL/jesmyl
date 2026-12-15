import { describe, expect, it } from 'vitest';
import type { CmComOrderWid, IExportableOrder } from 'shared/api';
import { CmComBlockKindKey } from 'shared/values/cm/block-kinds/BlockKind.model';
import { cmComOrderCheckIsAnchorReplica } from './cmComOrderCheckIsAnchorReplica.utils';

const makeOrd = (w: number, k?: CmComBlockKindKey, a?: number): IExportableOrder => ({
  w: w as CmComOrderWid,
  k,
  a: a as CmComOrderWid | undefined,
});

const cases: { title: string; ords: IExportableOrder[]; sourcei: number; expected: boolean }[] = [
  {
    title: 'detects a replica when a non-inherit anchor after the source refers to the lead',
    ords: [makeOrd(1, CmComBlockKindKey.One), makeOrd(2, CmComBlockKindKey.Plus), makeOrd(3, CmComBlockKindKey.One, 1)],
    sourcei: 1,
    expected: true,
  },
  {
    title: 'ignores a plain continuation without a referrer to the lead',
    ords: [makeOrd(1, CmComBlockKindKey.One), makeOrd(2, CmComBlockKindKey.Plus)],
    sourcei: 1,
    expected: false,
  },
  {
    title: 'ignores a continuation whose nearest non-inherit predecessor is the anchor itself',
    ords: [makeOrd(1, CmComBlockKindKey.One), makeOrd(2, CmComBlockKindKey.One, 1), makeOrd(3, CmComBlockKindKey.Plus)],
    sourcei: 2,
    expected: false,
  },
  {
    title: 'ignores an inherit-kind referrer to the lead after the source',
    ords: [
      makeOrd(1, CmComBlockKindKey.One),
      makeOrd(2, CmComBlockKindKey.Plus),
      makeOrd(3, CmComBlockKindKey.Plus, 1),
    ],
    sourcei: 1,
    expected: false,
  },
  {
    title: 'detects a non-inherit referrer to the lead after intervening inherit ords',
    ords: [
      makeOrd(1, CmComBlockKindKey.One),
      makeOrd(2, CmComBlockKindKey.Plus),
      makeOrd(3, CmComBlockKindKey.Plus),
      makeOrd(4, CmComBlockKindKey.One, 1),
    ],
    sourcei: 1,
    expected: true,
  },
];

describe('cmComOrderCheckIsAnchorReplica', () => {
  it.each(cases)('$title', ({ ords, sourcei, expected }) => {
    expect(cmComOrderCheckIsAnchorReplica(ords, ords[sourcei])).toBe(expected);
  });
});
