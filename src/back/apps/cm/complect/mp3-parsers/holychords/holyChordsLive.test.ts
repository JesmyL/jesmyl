import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from '../fetchMp3PageHtml';
import { takeMp3Page } from '../takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('holychords parser (live)', async () => {
  const reachable = await isReachable('https://holychords.pro/');

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses the song page from holychords.pro', async () => {
      const result = await takeMp3Page('https://holychords.pro/31674');

      expect(result.links[0]).toBe('https://holychords.pro/uploads/music/20220101/20220101143801.mp3');
      expect(result.links.every(link => link.startsWith('https://holychords.pro/'))).toBe(true);
      expect(result.text.length).toBeGreaterThan(0);
    }, 30000);
  });
});
