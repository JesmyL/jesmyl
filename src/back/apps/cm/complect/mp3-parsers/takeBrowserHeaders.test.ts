import { describe, expect, it } from 'vitest';
import { takeBrowserHeaders } from './takeBrowserHeaders.utils';

const chromiumPlatformHints: Record<string, string> = {
  'Windows NT 10.0; Win64; x64': '"Windows"',
  Macintosh: '"macOS"',
  'X11; Linux': '"Linux"',
};

const takeUserAgentPlatform = (userAgent: string) => /^Mozilla\/5\.0 \(([^)]+)\)/.exec(userAgent)?.[1] ?? '';

describe('takeBrowserHeaders', () => {
  it('keeps gzip and navigation headers fixed', () => {
    for (let index = 0; index < 50; index++) {
      const headers = takeBrowserHeaders();
      expect(headers['Accept-Encoding']).toBe('gzip');
      expect(headers['Sec-Fetch-Dest']).toBe('document');
      expect(headers['Sec-Fetch-Mode']).toBe('navigate');
      expect(headers['Sec-Fetch-Site']).toBe('none');
      expect(headers['Sec-Fetch-User']).toBe('?1');
      expect(headers['Upgrade-Insecure-Requests']).toBe('1');
    }
  });

  it('builds coherent chromium sets', () => {
    for (let index = 0; index < 50; index++) {
      const headers = takeBrowserHeaders();
      if (!headers['Sec-Ch-Ua']) continue;
      const chromeVersion = /Chrome\/(\d+)\.0\.0\.0/.exec(headers['User-Agent'])?.[1];
      expect(chromeVersion).toBeDefined();
      expect(headers['Sec-Ch-Ua']).toBe(`"Chromium";v="${chromeVersion}", "Not_A Brand";v="24"`);
      expect(headers['Sec-Ch-Ua-Mobile']).toBe('?0');
      expect(headers['Sec-Ch-Ua-Platform']).toBe(chromiumPlatformHints[takeUserAgentPlatform(headers['User-Agent'])]);
    }
  });

  it('builds firefox sets without client hints', () => {
    for (let index = 0; index < 50; index++) {
      const headers = takeBrowserHeaders();
      if (headers['Sec-Ch-Ua']) continue;
      expect(headers['User-Agent']).toMatch(/Gecko\/20100101 Firefox\/\d+$/);
      expect(Object.keys(headers).some(key => key.startsWith('Sec-Ch-Ua'))).toBe(false);
    }
  });

  it('varies user agents across generations', () => {
    const userAgents = new Set(Array.from({ length: 20 }, () => takeBrowserHeaders()['User-Agent']));
    expect(userAgents.size).toBeGreaterThan(1);
  });
});
