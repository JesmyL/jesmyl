import { describe, expect, it } from 'vitest';
import { decodeHolyChordsAudioPath } from './decodeHolyChordsAudioPath.utils';

describe('decodeHolyChordsAudioPath', () => {
  it('decodes the real holychords pair into the song mp3 path', () => {
    expect(
      decodeHolyChordsAudioPath(
        'HUATVVoDVkZMXhBLX1pKBQYHVgBVVAAXVwIGA1ZXVQYDAVABBVMcWBMA',
        '25c95b25c3e869e765d0dd18e241ffe7',
      ),
    ).toBe('/uploads/music/20220101/20220101143801.mp3');
  });
});
