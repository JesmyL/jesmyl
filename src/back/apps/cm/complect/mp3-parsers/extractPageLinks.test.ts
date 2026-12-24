import { describe, expect, it } from 'vitest';
import { parse } from 'node-html-parser';
import { numLeadToHttpLinkData, takeCmHttpLinkConfigOrigin } from '../com-http-links.data';
import { extractPageLinks } from './extractPageLinks.utils';
import { parseMailruPage } from './mailru';
import { parseMp3xaPage } from './mp3xa';

const extract = (html: string) => extractPageLinks(parse(html), 'https://example.com', 'a[href]', 'href');

describe('extractPageLinks', () => {
  it('resolves relative values against the parser origin', () => {
    expect(extract('<a href="/audio/song.mp3"></a>')).toEqual(['https://example.com/audio/song.mp3']);
  });

  it('keeps absolute foreign-host URLs as-is', () => {
    expect(extract('<a href="https://cdn.other.org/song.mp3"></a>')).toEqual(['https://cdn.other.org/song.mp3']);
  });

  it('applies the mp3xa rewrite to relative and absolute URLs', () => {
    const html = '<a data-url="/song.mp3"></a><a data-url="https://cdn.mp3xa.me/song.mp3"></a>';

    expect(
      parseMp3xaPage({
        src: 'https://mp3xa.me/',
        html,
        origin: takeCmHttpLinkConfigOrigin(numLeadToHttpLinkData['12~']),
      }).links,
    ).toEqual(['https://cdn.mp3xa.me/song.mp3']);
  });

  it('applies the mailru rewrite after resolving relative and absolute URLs', () => {
    const html = '<div data-audio-src="/a.mp3"></div><div data-audio-src="https://m.my.mail.ru/a.mp3"></div>';

    expect(
      parseMailruPage({
        src: 'https://m.my.mail.ru/',
        html,
        origin: takeCmHttpLinkConfigOrigin(numLeadToHttpLinkData['14~']),
      }).links,
    ).toEqual(['https://moosic.my.mail.ru/a.mp3']);
  });
});
