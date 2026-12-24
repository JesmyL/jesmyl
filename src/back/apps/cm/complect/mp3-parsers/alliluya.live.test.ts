import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeMp3Page } from './takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('alliluya parser (live)', async () => {
  const reachable = await isReachable('https://alliluya.com/');

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses a song page from alliluya.com', async () => {
      const result = await takeMp3Page('https://alliluya.com/song/3396/yarkaya-zvyozdochka-na-nebe-gorit');

      expect(result.links.length).toBeGreaterThan(0);
      expect(result.links.every(link => new URL(link).origin === 'https://alliluya.com')).toBe(true);
      expect(result.text).toBe('');
    }, 30000);
  });
});
