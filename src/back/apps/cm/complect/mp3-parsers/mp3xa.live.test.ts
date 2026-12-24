import { describe, expect, it } from 'vitest';
import { fetchMp3PageHtml } from './fetchMp3PageHtml';
import { takeMp3Page } from './takeMp3Page';

const isReachable = (url: string) =>
  fetchMp3PageHtml(url).then(
    () => true,
    () => false,
  );

describe('mp3xa parser (live)', async () => {
  const reachable = await isReachable('https://mp3xa.me/');

  describe.skipIf(!reachable)('site is reachable', () => {
    it('parses a song page from mp3xa.me', async () => {
      const result = await takeMp3Page('https://mp3xa.me/hits/1528020-bagryana-nebo-vrednyjj-i-rodnojj.html');

      expect(result.links.length).toBeGreaterThan(0);
      expect(result.links.every(link => new URL(link).host === 'cdn.mp3xa.me')).toBe(true);
      expect(result.text).toBe('');
    }, 30000);
  });
});
