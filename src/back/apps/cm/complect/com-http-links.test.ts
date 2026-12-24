import { describe, expect, it } from 'vitest';
import { Bool } from 'shared/enums';
import {
  makeCmComHttpLinkFromNumLead,
  makeCmComNumLeadLinkFromHttp,
  takeCmHttpLinkConfigOrigin,
  takeCmHttpLinkConfigUrl,
  takeCmMp3SiteOrigins,
} from './com-http-links';

describe('com-http-links config', () => {
  it('builds scheme-aware origins and urls from host and path', () => {
    expect(takeCmHttpLinkConfigOrigin({ host: 'example.com', path: 'a' })).toBe('https://example.com');
    expect(takeCmHttpLinkConfigOrigin({ host: 'example.com', path: 'a', http: Bool.True })).toBe('http://example.com');
    expect(takeCmHttpLinkConfigUrl({ host: 'example.com', path: 'a', http: Bool.True })).toBe('http://example.com/a/');
    expect(takeCmHttpLinkConfigUrl({ host: 'example.com', path: '' })).toBe('https://example.com/');
  });

  it('derives all unique origins preserving first-seen order', () => {
    expect(takeCmMp3SiteOrigins()).toEqual([
      'https://holychords.pro',
      'https://ps.vkuseraudio.net',
      'https://fonki.pro',
      'https://kg-music.club',
      'https://hvalite.com',
      'https://alliluya.com',
      'https://archive.org',
      'https://livepleer.com',
      'https://moosic.my.mail.ru',
      'https://youthsongs.ru',
      'https://mp3xa.me',
      'https://cdn.mp3xa.me',
      'https://m.my.mail.ru',
      'https://my.mail.ru',
    ]);
  });

  it('builds urls from num-lead links using configured host and path', () => {
    expect(makeCmComHttpLinkFromNumLead('1~2022/a.mp3')).toBe('https://holychords.pro/uploads/music/2022/a.mp3');
    expect(makeCmComHttpLinkFromNumLead('1~dir~~tail')).toBe('https://holychords.pro/uploads/music/dir/dirtail');
    expect(makeCmComHttpLinkFromNumLead('12~hits/a.html')).toBe('https://mp3xa.me/hits/a.html');
    expect(makeCmComHttpLinkFromNumLead('11~song/a')).toBe('https://youthsongs.ru/song/a');
  });

  it('resolves num-lead links from urls using the longest configured prefix', () => {
    expect(makeCmComNumLeadLinkFromHttp('https://holychords.pro/uploads/music/2022/a.mp3')).toBe('1~2022/a.mp3');
    expect(makeCmComNumLeadLinkFromHttp('https://holychords.pro/storage/music/2022/a.mp3')).toBe('2~2022/a.mp3');
    expect(makeCmComNumLeadLinkFromHttp('https://mp3xa.me/hits/a.html')).toBe('12~hits/a.html');
    expect(makeCmComNumLeadLinkFromHttp('https://my.mail.ru/music/a')).toBe('15~music/a');
  });
});
