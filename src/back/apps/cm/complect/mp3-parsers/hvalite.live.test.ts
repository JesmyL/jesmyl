import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeMp3Page } from './takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('hvalite parser (live)', async () => {
  const reachable = await isReachable('https://hvalite.com/');

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses a song page from hvalite.com', async () => {
      const result = await takeMp3Page('https://hvalite.com/songs/mama-82');

      expect(result.links.length).toBeGreaterThan(0);
      expect(result.links.every(link => new URL(link).origin === 'https://hvalite.com')).toBe(true);
      expect(typeof result.text).toBe('string');
    }, 30000);
  });
});
