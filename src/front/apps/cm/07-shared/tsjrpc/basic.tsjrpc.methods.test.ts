import { describe, expect, it, vi } from 'vitest';
import { CmComWid } from 'shared/api';
import { cmTsjrpcClient } from './basic.tsjrpc.methods';

const { send, put } = vi.hoisted(() => ({ send: vi.fn(), put: vi.fn() }));

vi.mock('#shared/soki', () => ({ soki: { send } }));
vi.mock('../state/cmIDB', () => ({ cmIDB: { tb: { comAudioTrackMarks_v3: { put } } } }));

const selector = [22, 1, 2];

if (!Promise.withResolvers) {
  Promise.withResolvers = <T>() => {
    let resolve!: (value: T | PromiseLike<T>) => void;
    let reject!: (reason?: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  };
}

describe('takeFreshComAudioMarksPack_v1', () => {
  it('keeps a stored non-canonical key byte-for-byte in the IDB cache pack', async () => {
    const pack = {
      comw: 7 as CmComWid,
      m: 1,
      marks: { a1b2c3: { '0': '', '0.11': selector } },
    };
    send.mockResolvedValueOnce(pack);

    await cmTsjrpcClient.takeFreshComAudioMarksPack_v1({ mod: 0, comw: pack.comw });

    expect(put).toHaveBeenCalledTimes(1);
    expect(put).toHaveBeenCalledWith({
      ...pack,
      marks: { a1b2c3: { '0': '', '0.11': selector } },
    });
    expect(Object.keys((put.mock.calls[0][0] as { marks: { a1b2c3: Record<string, unknown> } }).marks.a1b2c3)).toEqual([
      '0',
      '0.11',
    ]);
  });
});
