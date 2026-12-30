import { configureAtomaric, AtomaricLocalStorage } from 'atomaric';
import { produce } from 'immer';
import { useSyncExternalStore } from 'react';
import { CmAudioSrc } from 'shared/api';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

const { audio, seekableBlobMock, cachedBlobMock, addCachedSrcMock, removeCachedSrcsMock, cachedSrcs } = vi.hoisted(
  () => ({
    audio: {
      src: '',
      currentTime: 0,
      duration: 100,
      paused: true,
      error: null,
      preload: '',
      playbackRate: 1,
      seekable: { length: 0, end: () => 0 },
      addEventListener: vi.fn(),
      removeAttribute: vi.fn(),
      play: vi.fn(async () => {}),
      pause: vi.fn(),
    },
    seekableBlobMock: vi.fn(async () => new Blob(['audio'])),
    cachedBlobMock: vi.fn(async (): Promise<Blob | nil> => null),
    addCachedSrcMock: vi.fn(),
    removeCachedSrcsMock: vi.fn(async () => {}),
    cachedSrcs: [] as CmAudioSrc[],
  }),
);

vi.mock('#basis/locale', () => ({ translateBase: () => '' }));
vi.mock('#shared/ui/modal', () => ({ makeToastKOMoodConfig: () => ({}) }));
vi.mock('sonner', () => ({ toast: vi.fn() }));
vi.mock('shared/utils', async importOriginal => ({ ...(await importOriginal()), retNull: () => null }));
vi.mock('../lib/seek', () => ({ takeCmComAudioPlayerSeekableBlob: seekableBlobMock }));
vi.mock('../lib/audioCache', () => ({
  cmComAudioPlayerAddCachedSrc: addCachedSrcMock,
  cmComAudioPlayerRemoveCachedSrcs: removeCachedSrcsMock,
  cmComAudioPlayerCachedSrcsAtom: { get: () => cachedSrcs },
  takeCmComAudioPlayerCachedBlob: cachedBlobMock,
  takeCmComAudioPlayerTrackUrl: (src: string) => `track/${src}`,
}));

const originalCreateElement = document.createElement.bind(document) as (tag: string) => HTMLElement;
vi.spyOn(document, 'createElement').mockImplementation(((tag: string) =>
  tag === 'audio' ? audio : originalCreateElement(tag)) as typeof document.createElement);

const srcA = 'abc' as CmAudioSrc;
let player: typeof import('./current-play-com');

const flush = () => new Promise(resolve => setTimeout(resolve, 0));

beforeAll(async () => {
  player = await import('./current-play-com');
});

describe('cmComAudioPlayerUpdateCurrentTime', () => {
  beforeEach(() => {
    audio.src = '';
    audio.currentTime = 0;
    audio.paused = true;
    audio.seekable = { length: 0, end: () => 0 };
    seekableBlobMock.mockClear();
    player.cmComAudioPlayerSetSrc(null);
  });

  afterEach(() => {
    player.cmComAudioPlayerSetSrc(null);
  });

  it('switches a non-seekable network source to a seekable blob and lands on the requested time', async () => {
    player.cmComAudioPlayerSetSrc(srcA);
    audio.seekable = { length: 1, end: () => 0 };

    player.cmComAudioPlayerUpdateCurrentTime(60);
    await flush();

    expect(seekableBlobMock).toHaveBeenCalledWith(srcA);
    expect(audio.src.startsWith('blob:')).toBe(true);
    expect(audio.currentTime).toBe(60);
  });

  it('seeks directly when the source is already seekable', () => {
    player.cmComAudioPlayerSetSrc(srcA);
    audio.src = 'blob:local';

    player.cmComAudioPlayerUpdateCurrentTime(30);

    expect(seekableBlobMock).not.toHaveBeenCalled();
    expect(audio.currentTime).toBe(30);
  });

  it('never fetches a blob to seek back to the beginning', () => {
    player.cmComAudioPlayerSetSrc(srcA);
    audio.seekable = { length: 1, end: () => 0 };
    audio.currentTime = 20;

    player.cmComAudioPlayerUpdateCurrentTime(0);

    expect(seekableBlobMock).not.toHaveBeenCalled();
    expect(audio.currentTime).toBe(0);
  });
});

describe('cmComAudioPlayerSetSrc background cache check', () => {
  beforeEach(() => {
    audio.src = '';
    audio.currentTime = 0;
    audio.paused = true;
    audio.error = null;
    cachedSrcs.length = 0;
    cachedBlobMock.mockReset();
    cachedBlobMock.mockResolvedValue(null);
    addCachedSrcMock.mockClear();
    removeCachedSrcsMock.mockClear();
    audio.play.mockClear();
    player.cmComAudioPlayerIsPlayAtom.set(false);
    player.cmComAudioPlayerSetSrc(null);
  });

  afterEach(() => {
    player.cmComAudioPlayerSetSrc(null);
    player.cmComAudioPlayerIsPlayAtom.set(false);
  });

  it('starts a listed cached src from the network URL and calls play synchronously', () => {
    cachedSrcs.push(srcA);
    cachedBlobMock.mockImplementation(() => new Promise<Blob | nil>(() => {}));

    player.cmComAudioPlayerSetSrc(srcA);
    player.cmComAudioPlayerSwitchIsPlay(true);

    expect(audio.src).toBe('track/abc');
    expect(audio.play).toHaveBeenCalled();
  });

  it('swaps to the blob and adds the src to the list when the background check finds it before sound starts', async () => {
    cachedBlobMock.mockResolvedValue(new Blob(['audio']));

    player.cmComAudioPlayerSetSrc(srcA);
    await flush();

    expect(audio.src.startsWith('blob:')).toBe(true);
    expect(addCachedSrcMock).toHaveBeenCalledWith(srcA);
  });

  it('drops a listed src from the list when the background check finds no blob', async () => {
    cachedSrcs.push(srcA);
    cachedBlobMock.mockResolvedValue(null);

    player.cmComAudioPlayerSetSrc(srcA);
    await flush();

    expect(removeCachedSrcsMock).toHaveBeenCalledWith([srcA]);
    expect(addCachedSrcMock).not.toHaveBeenCalled();
  });

  it('does not drop a listed src when the cache read rejects', async () => {
    cachedSrcs.push(srcA);
    cachedBlobMock.mockRejectedValue('cache read failed');
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      player.cmComAudioPlayerSetSrc(srcA);
      await flush();

      expect(removeCachedSrcsMock).not.toHaveBeenCalled();
      expect(addCachedSrcMock).not.toHaveBeenCalled();
      expect(consoleError).toHaveBeenCalledWith('[cm audio cache]', 'cache read failed');
    } finally {
      consoleError.mockRestore();
    }
  });

  it('shows loading only for a waiting stall after playback has begun', () => {
    const waitingListener = audio.addEventListener.mock.calls.find(([eventName]) => eventName === 'waiting')?.[1];
    const playingListener = audio.addEventListener.mock.calls.find(([eventName]) => eventName === 'playing')?.[1];

    player.cmComAudioPlayerSetSrc(srcA);
    player.cmComAudioPlayerSwitchIsPlay(true);

    waitingListener();
    expect(player.cmComAudioPlayerIsSrcLoadingAtom.get()).toBe(false);

    playingListener();
    waitingListener();
    expect(player.cmComAudioPlayerIsSrcLoadingAtom.get()).toBe(true);

    player.cmComAudioPlayerSetSrc(null);
    player.cmComAudioPlayerSetSrc(srcA);
    player.cmComAudioPlayerSwitchIsPlay(true);

    waitingListener();
    expect(player.cmComAudioPlayerIsSrcLoadingAtom.get()).toBe(false);
  });
});
