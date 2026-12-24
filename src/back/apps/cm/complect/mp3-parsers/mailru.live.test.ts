import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeMp3Page } from './takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('mailru parser (live)', async () => {
  const reachable = await Promise.all([isReachable('https://m.my.mail.ru/'), isReachable('https://my.mail.ru/')]).then(
    results => results.every(Boolean),
  );

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses music search pages from m.my.mail.ru and my.mail.ru', async () => {
      const pages = [
        'https://m.my.mail.ru/music/search?query=%D0%BC%D0%B0%D0%BC%D0%B0',
        'https://my.mail.ru/music/search?query=%D0%BC%D0%B0%D0%BC%D0%B0',
      ];

      for (const page of pages) {
        const result = await takeMp3Page(page);

        expect(result.links.length).toBeGreaterThan(0);
        expect(result.links.every(link => new URL(link).host.startsWith('moosic.my.'))).toBe(true);
        expect(result.text).toBe('');
      }
    }, 60000);
  });
});
