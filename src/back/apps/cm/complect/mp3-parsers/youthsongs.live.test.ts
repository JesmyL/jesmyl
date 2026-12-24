import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeMp3Page } from './takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('youthsongs parser (live)', async () => {
  const reachable = await isReachable('https://youthsongs.ru/');

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses the youthsongs.ru page', async () => {
      const result = await takeMp3Page('https://youthsongs.ru/');

      expect(result.links.length).toBeGreaterThan(0);
      expect(result.links.every(link => new URL(link).origin === 'https://youthsongs.ru')).toBe(true);
      expect(result.text).toBe('');
    }, 30000);
  });
});
