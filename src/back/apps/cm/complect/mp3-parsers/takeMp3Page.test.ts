import { beforeEach, describe, expect, it, vi } from 'vitest';

const { fetchMp3PageHtml } = vi.hoisted(() => ({ fetchMp3PageHtml: vi.fn() }));

vi.mock('./fetchMp3PageHtml', () => ({ fetchMp3PageHtml }));

import { takeMp3Page } from './takeMp3Page';

describe('takeMp3Page', () => {
  beforeEach(() => vi.clearAllMocks());

  it('rejects a configured origin without a parser before fetching', async () => {
    await expect(takeMp3Page('https://cdn.mp3xa.me/page')).rejects.toBeDefined();

    expect(fetchMp3PageHtml).not.toHaveBeenCalled();
  });

  it('rejects a direct audio URL before fetching', async () => {
    await expect(takeMp3Page('https://unknown.example/file.mp3')).rejects.toBeDefined();

    expect(fetchMp3PageHtml).not.toHaveBeenCalled();
  });

  it('uses the parser from the matched config entry', async () => {
    fetchMp3PageHtml.mockResolvedValueOnce('<a data-url="/song.mp3"></a>');

    const result = await takeMp3Page('https://mp3xa.me/hits/1.html');

    expect(result.links).toEqual(['https://cdn.mp3xa.me/song.mp3']);
  });

  it('scans the page of an unknown origin', async () => {
    fetchMp3PageHtml.mockResolvedValueOnce(
      '<a href="https://cdn.example/track1.mp3?token=x"></a><a href="https://cdn.example/cover.jpg"></a>',
    );

    const result = await takeMp3Page('https://unknown.example/song');

    expect(result).toEqual({ links: ['https://cdn.example/track1.mp3?token=x'], text: '' });
  });

  it('does not fetch deep resources without the deep flag', async () => {
    fetchMp3PageHtml.mockResolvedValueOnce('<script src="/app.js"></script>');

    const result = await takeMp3Page('https://unknown.example/page');

    expect(fetchMp3PageHtml).toHaveBeenCalledTimes(1);
    expect(result.links).toEqual([]);
  });

  it('fetches only the first 15 referenced js/json resources in deep mode', async () => {
    const pageUrl = 'https://unknown.example/page';
    const firstResourceUrl = 'https://unknown.example/local/app.js';
    const resourceUrls = Array.from({ length: 20 }, (_, i) => `https://cdn.example/r${i}.js`);
    const html = [
      '<img src="https://cdn.example/image.png">',
      '<script src="/local/app.js"></script>',
      '<script src="/local/app.js"></script>',
      ...resourceUrls.map(url => `<script src="${url}"></script>`),
      '<a href="https://cdn.example/page.html"></a>',
    ].join('');
    const expectedResourceUrls = [firstResourceUrl, ...resourceUrls.slice(0, 14)];
    const linkByUrl = new Map(expectedResourceUrls.map((url, i) => [url, `https://cdn.example/deep-${i}.mp3`]));

    fetchMp3PageHtml.mockImplementation(async (url: string) => {
      if (url === pageUrl) return html;
      if (url === 'https://cdn.example/r3.js') throw 'failed';

      return `<script>var audio = "${linkByUrl.get(url) ?? ''}";</script>`;
    });

    const result = await takeMp3Page(pageUrl, true);
    const fetchedUrls = fetchMp3PageHtml.mock.calls.map(([url]) => url);

    expect(fetchedUrls).toHaveLength(16);
    expect(fetchedUrls[0]).toBe(pageUrl);
    expect(fetchedUrls.slice(1)).toEqual(expectedResourceUrls);
    expect(result.links).toEqual(
      expectedResourceUrls.filter(url => url !== 'https://cdn.example/r3.js').map(url => linkByUrl.get(url) ?? ''),
    );
  });
});
