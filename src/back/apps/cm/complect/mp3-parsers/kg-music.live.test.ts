import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeMp3Page } from './takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('kg-music parser (live)', async () => {
  const reachable = await isReachable('https://kg-music.club/');

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses a song page from kg-music.club', async () => {
      const result = await takeMp3Page('https://kg-music.club/songs/glubina');

      expect(result.links.length).toBeGreaterThan(0);
      expect(result.links.every(link => new URL(link).origin === 'https://kg-music.club')).toBe(true);
      expect(result.text.length).toBeGreaterThan(0);
    }, 30000);
  });
});
