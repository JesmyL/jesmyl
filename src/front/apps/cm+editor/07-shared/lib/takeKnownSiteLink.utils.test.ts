import { describe, expect, it } from 'vitest';
import { CmOrigin } from 'shared/model/cm/mp3.model';
import { takeKnownSiteLink } from './takeKnownSiteLink.utils';

const origins: CmOrigin[] = ['https://holychords.pro'];

describe('takeKnownSiteLink', () => {
  it('finds the first known-site link among other links', () => {
    const text = `Текст песни
https://youtube.com/watch
https://holychords.pro/song/123
https://holychords.pro/other`;

    expect(takeKnownSiteLink(text, origins)).toBe('https://holychords.pro/song/123');
  });

  it('ignores unknown-site links', () => {
    expect(takeKnownSiteLink('https://youtube.com/watch', origins)).toBeNull();
  });

  it('finds a link in the middle of a line', () => {
    expect(takeKnownSiteLink('перед https://holychords.pro/song после', origins)).toBe('https://holychords.pro/song');
  });

  it('returns null when there is no link', () => {
    expect(takeKnownSiteLink('просто текст', origins)).toBeNull();
  });

  it('depends on the passed origins', () => {
    expect(takeKnownSiteLink('https://holychords.pro/song', [])).toBeNull();
  });
});
