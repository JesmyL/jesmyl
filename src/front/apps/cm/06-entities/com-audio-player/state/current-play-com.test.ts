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

const { audio, seekableBlobMock } = vi.hoisted(() => ({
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
}));

vi.mock('#basis/locale', () => ({ translateBase: () => '' }));
vi.mock('#shared/ui/modal', () => ({ makeToastKOMoodConfig: () => ({}) }));
vi.mock('sonner', () => ({ toast: vi.fn() }));
vi.mock('shared/utils', async importOriginal => ({ ...(await importOriginal()), retNull: () => null }));
vi.mock('../lib/seek', () => ({ takeCmComAudioPlayerSeekableBlob: seekableBlobMock }));
vi.mock('../lib/audioCache', () => ({
  cmComAudioPlayerAddCachedSrc: vi.fn(),
  cmComAudioPlayerCachedSrcsAtom: { get: () => new Set() },
  takeCmComAudioPlayerCachedBlob: vi.fn(async () => null),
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
