import { beforeEach, describe, expect, it, vi } from 'vitest';

const { fetchMp3PageHtml } = vi.hoisted(() => ({ fetchMp3PageHtml: vi.fn() }));

vi.mock('./fetchMp3PageHtml', () => ({ fetchMp3PageHtml }));

import { takeMp3Page } from './takeMp3Page';

describe('takeMp3Page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects a configured origin without a parser before fetching', async () => {
    await expect(takeMp3Page('https://cdn.mp3xa.me/song.mp3')).rejects.toBeDefined();

    expect(fetchMp3PageHtml).not.toHaveBeenCalled();
  });

  it('rejects an unknown origin before fetching', async () => {
    await expect(takeMp3Page('https://unknown.example/song')).rejects.toBeDefined();

    expect(fetchMp3PageHtml).not.toHaveBeenCalled();
  });

  it('uses the parser from the matched config entry', async () => {
    fetchMp3PageHtml.mockResolvedValueOnce('<a data-url="/song.mp3"></a>');

    const result = await takeMp3Page('https://mp3xa.me/hits/1.html');

    expect(result.links).toEqual(['https://cdn.mp3xa.me/song.mp3']);
  });
});
