import { describe, expect, it } from 'vitest';
import { isAudioFilePath } from 'shared/utils/cm/isAudioFilePath.utils';
import { scanTextTrackLinks } from './scanTextTrackLinks.utils';

const origin = 'https://site.org';

describe('scanTextTrackLinks', () => {
  it('finds plain links with a query after the audio extension', () => {
    const text = '<audio src="https://cdn.example/uploads/track1.mp3?token=x"></audio>';

    expect(scanTextTrackLinks(text, origin)).toEqual(['https://cdn.example/uploads/track1.mp3?token=x']);
  });

  it('deduplicates links', () => {
    const text = 'https://cdn.example/a.mp3 https://cdn.example/a.mp3';

    expect(scanTextTrackLinks(text, origin)).toEqual(['https://cdn.example/a.mp3']);
  });

  it('ignores non-audio extensions', () => {
    const text = 'https://cdn.example/cover.jpg https://cdn.example/file.mp4';

    expect(scanTextTrackLinks(text, origin)).toEqual([]);
  });

  it('decodes a base64 token to a track link', () => {
    const token = Buffer.from('https://cdn.example/base64.mp3').toString('base64');

    expect(scanTextTrackLinks(`data-a="${token}"`, origin)).toEqual(['https://cdn.example/base64.mp3']);
  });

  it('decodes a percent-encoded link', () => {
    const token = encodeURIComponent('https://cdn.example/percent.mp3?x=1');

    expect(scanTextTrackLinks(`url=${token}`, origin)).toEqual(['https://cdn.example/percent.mp3?x=1']);
  });

  it('decodes a hex token to a track link', () => {
    const token = Buffer.from('https://cdn.example/hex.mp3').toString('hex');

    expect(scanTextTrackLinks(`src="${token}"`, origin)).toEqual(['https://cdn.example/hex.mp3']);
  });

  it('resolves a relative decoded link against the page origin', () => {
    const token = Buffer.from('/uploads/relative.mp3?token=x').toString('base64');

    expect(scanTextTrackLinks(`data-a="${token}"`, origin)).toEqual(['https://site.org/uploads/relative.mp3?token=x']);
  });
});

describe('isAudioFilePath', () => {
  it('recognizes audio pathnames only by the final extension', () => {
    expect(isAudioFilePath('/file.mp3')).toBe(true);
    expect(isAudioFilePath('/FILE.MP3')).toBe(true);
    expect(isAudioFilePath('/file.jpg')).toBe(false);
    expect(isAudioFilePath('/file.mp3/extra')).toBe(false);
    expect(isAudioFilePath('/mp3')).toBe(false);
  });
});
