import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CmComAudioMarkEditPack, CmComAudioMarkPackTime, CmComWid, parseCmAudioTail } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { cmEditComExternalsTsjrpcAudioMarks } from './audioMarks';

const { state } = vi.hoisted(() => ({ state: { storedPack: null as unknown } }));

vi.mock('back/complect/throwIfNoUserAccessRight', () => ({
  throwIfNoUserAccessRight: async () => false,
}));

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

const comw = 12 as CmComWid;
const time = 2000 as CmComAudioMarkPackTime;
const newTime = 3000 as CmComAudioMarkPackTime;
const selector = [22, 1, 2] as CmBroadcastMonolineSlideSelectorId;
const args = { src, time, newTime, comw };
const tool = { client: null, auth: undefined, visitInfo: undefined };
const storedPack = { a1b2c3: { 1000: selector, 2000: 'label' } };
const movedPack = { a1b2c3: { '1000.0': selector, '3000.0': 'label' } };

beforeEach(() => (state.storedPack = structuredClone(storedPack)));

describe('updateAudioMarks_v2', () => {
  it('writes a bare selector and keeps the auto-created zero key', async () => {
    const result = await cmEditComExternalsTsjrpcAudioMarks.updateAudioMarks_v2(
      {
        comw,
        src,
        time,
        sel: selector,
      },
      tool,
    );

    expect(result.value).toEqual({ comw, marks: { a1b2c3: { '0': '', '1000.0': selector, '2000.0': selector } } });
    expect(state.storedPack).toEqual({ a1b2c3: { '0': '', '1000.0': selector, '2000.0': selector } });
  });

  it('flattens a wrapped stored pack before writing', async () => {
    state.storedPack = { a1b2c3: { 1000: { sel: selector, ns: 3 }, 2000: { sel: 'label', ns: 7 } } };

    const removalMarks: CmComAudioMarkEditPack[CmComWid] = { [src]: { [time]: null } };

    await cmEditComExternalsTsjrpcAudioMarks.updateAudioMarks_v2({ comw, marks: removalMarks }, tool);

    expect(state.storedPack).toEqual({ a1b2c3: { '0': '', '1000.0': selector } });
  });

  it('deletes a whole-second mark by its canonical key', async () => {
    state.storedPack = { a1b2c3: { 0: '', 1000: selector, 2000: 'label' } };

    const removalMarks: CmComAudioMarkEditPack[CmComWid] = { [src]: { [time]: null } };

    await cmEditComExternalsTsjrpcAudioMarks.updateAudioMarks_v2({ comw, marks: removalMarks }, tool);

    expect(state.storedPack).toEqual({ a1b2c3: { '0': '', '1000.0': selector } });
  });

  it('keeps a stored non-canonical key byte-for-byte while a new mark lands canonical', async () => {
    state.storedPack = { a1b2c3: { '0': '', '0.11': selector } };

    const result = await cmEditComExternalsTsjrpcAudioMarks.updateAudioMarks_v2(
      {
        comw,
        src,
        time: 12 as CmComAudioMarkPackTime,
        sel: selector,
      },
      tool,
    );

    expect(result.value).toEqual({
      comw,
      marks: { a1b2c3: { '0': '', '0.11': selector, '12.0': selector } },
    });
    expect(Object.keys(Object.values(result.value.marks ?? {})[0] ?? {})).toEqual(['0', '0.11', '12.0']);
    expect(state.storedPack).toEqual({ a1b2c3: { '0': '', '0.11': selector, '12.0': selector } });
    expect(Object.keys((state.storedPack as { a1b2c3: Record<string, unknown> }).a1b2c3)).toEqual([
      '0',
      '0.11',
      '12.0',
    ]);
  });

  it('deletes a src that falls below two keys', async () => {
    state.storedPack = { a1b2c3: { 0: '', 1000: selector } };

    const result = await cmEditComExternalsTsjrpcAudioMarks.updateAudioMarks_v2(
      {
        comw,
        src,
        time: 1000 as CmComAudioMarkPackTime,
        sel: null,
      },
      tool,
    );

    expect(result.value).toEqual({ comw, marks: null });
    expect(state.storedPack).toBeNull();
  });
});

describe('changeAudioMarkTime_v1', () => {
  it('returns the moved bare marks', async () => {
    const result = await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v1(args, tool);

    expect(result.value).toEqual({ comw, marks: movedPack });
  });

  it('stores the moved mark with its bare selector', async () => {
    await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v1(args, tool);

    expect(state.storedPack).toEqual(movedPack);
  });

  it('keeps a stored non-canonical key byte-for-byte when moving a mark', async () => {
    state.storedPack = { a1b2c3: { '0': '', '0.11': selector, 2000: 'label' } };

    const result = await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v1(args, tool);

    expect(result.value).toEqual({
      comw,
      marks: { a1b2c3: { '0': '', '0.11': selector, '3000.0': 'label' } },
    });
    expect(Object.keys(Object.values(result.value?.marks ?? {})[0] ?? {})).toEqual(['0', '0.11', '3000.0']);
    expect(state.storedPack).toEqual({ a1b2c3: { '0': '', '0.11': selector, '3000.0': 'label' } });
    expect(Object.keys((state.storedPack as { a1b2c3: Record<string, unknown> }).a1b2c3)).toEqual([
      '0',
      '0.11',
      '3000.0',
    ]);
  });

  it('rejects a whole-second newTime occupied by a canonical key', async () => {
    state.storedPack = { a1b2c3: { 1000: selector, 2000: 'label', 3000: selector } };
    let error: unknown;

    await cmEditComExternalsTsjrpcAudioMarks.changeAudioMarkTime_v1(args, tool).catch(err => (error = err));

    expect(typeof error).toBe('string');
  });
});
