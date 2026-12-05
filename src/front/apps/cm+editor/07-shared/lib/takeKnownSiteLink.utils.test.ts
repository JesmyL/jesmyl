import { describe, expect, it } from 'vitest';
import { CmMp3Rule } from 'shared/api';
import { takeKnownSiteLink } from './takeKnownSiteLink.utils';

const makeRule = (url: string): CmMp3Rule => ({ w: 0, url, attr: '', repReg: '', repText: '', query: '' });

const rules = [makeRule('https://holychords.pro')];

describe('takeKnownSiteLink', () => {
  it('finds the first known-site link among other links', () => {
    const text = `Текст песни
https://youtube.com/watch
https://holychords.pro/song/123
https://holychords.pro/other`;

    expect(takeKnownSiteLink(text, rules)).toBe('https://holychords.pro/song/123');
  });

  it('ignores unknown-site links', () => {
    expect(takeKnownSiteLink('https://youtube.com/watch', rules)).toBeNull();
  });

  it('finds a link in the middle of a line', () => {
    expect(takeKnownSiteLink('перед https://holychords.pro/song после', rules)).toBe('https://holychords.pro/song');
  });

  it('returns null while the rules are not loaded', () => {
    expect(takeKnownSiteLink('https://holychords.pro/song', undefined)).toBeNull();
    expect(takeKnownSiteLink('https://holychords.pro/song', [])).toBeNull();
  });

  it('returns null when there is no link', () => {
    expect(takeKnownSiteLink('просто текст', rules)).toBeNull();
  });
});
