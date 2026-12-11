import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CmComAudioMarkPackTime, CmComWid, parseCmAudioTail } from 'shared/api';
import { parseCmComAudioMarkPack } from 'shared/utils/cm/com/parseCmComAudioMarkPack.utils';
import { cmEditComExternalsTsjrpcAudioMarks } from './audioMarks';

const { state } = vi.hoisted(() => ({ state: { storedPack: null as unknown } }));

vi.mock('back/drizzle/drizzle.db', () => ({
  db: {
    execute: async () => [],
    select: () => ({
      from: () => ({
        where: () => ({
          limit: async () => [{ am: state.storedPack }],
        }),
      }),
    }),
  },
  dbUpdate: async (_comDB: unknown, set: { am: unknown }) => {
    state.storedPack = set.am;
  },
}));

const src = parseCmAudioTail('a1b2c3');
if (!src) throw '';

const parsePack = (pack: unknown) => {
  const parsed = parseCmComAudioMarkPack(pack);
  if (!parsed) throw '';
  return parsed;
};

const comw = 12 as CmComWid;
const time = 2000 as CmComAudioMarkPackTime;
const newTime = 3000 as CmComAudioMarkPackTime;
const selector = [22, 1, 2];
const args = { src, time, newTime, comw };
const storedPack = parsePack({
  a1b2c3: {
    1000: { sel: selector, ns: 3 },
    2000: { sel: 'label', ns: 7 },
  },
});
const movedPack = parsePack({
  a1b2c3: {
    1000: { sel: selector, ns: 3 },
    3000: { sel: 'label', ns: 7 },
  },
});

beforeEach(() => (state.storedPack = structuredClone(storedPack)));

describe('changeAudioMarkTime_v1', () => {
  it('returns the moved marks down-converted to bare selectors', async () => {
    const result = await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v1(args);

    expect(result.value).toEqual({ comw, marks: { [src]: { 1000: selector, 3000: 'label' } } });
  });

  it('stores the moved mark with its selector and namespace preserved', async () => {
    await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v1(args);

    expect(state.storedPack).toEqual(movedPack);
  });
});

describe('changeAudioMarkTime_v2', () => {
  it('returns the moved marks in the explicit value shape', async () => {
    const result = await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v2(args);

    expect(result.value).toEqual({ comw, marks: movedPack });
  });

  it('stores the moved mark with its selector and namespace preserved', async () => {
    await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v2(args);

    expect(state.storedPack).toEqual(movedPack);
  });
});
