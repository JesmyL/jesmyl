import {
  browserVersions,
  chromiumAccepts,
  chromiumPlatforms,
  chromiumUserAgentTail,
  chromiumUserAgentVersionSuffix,
  firefoxAccept,
  firefoxUserAgentTail,
  userAgentPrefix,
} from './browserHeaders.data';
import { browserAcceptLanguages } from './browserHeadersLocales.data';

const takeRandom = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

const takeFixedFetchHeaders = () => ({
  'Accept-Encoding': 'gzip',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'Upgrade-Insecure-Requests': '1',
});

const buildChromiumHeaders = () => {
  const version = takeRandom(browserVersions);
  const platform = takeRandom(chromiumPlatforms);
  return {
    'User-Agent': `${userAgentPrefix}${platform.userAgent}${chromiumUserAgentTail}${version}${chromiumUserAgentVersionSuffix}`,
    Accept: takeRandom(chromiumAccepts),
    'Accept-Language': takeRandom(browserAcceptLanguages),
    'Sec-Ch-Ua': `"Chromium";v="${version}", "Not_A Brand";v="24"`,
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': platform.clientHint,
    ...takeFixedFetchHeaders(),
  };
};

const buildFirefoxHeaders = () => {
  const version = takeRandom(browserVersions);
  const platform = takeRandom(chromiumPlatforms);
  return {
    'User-Agent': `${userAgentPrefix}${platform.userAgent}${firefoxUserAgentTail}${version}`,
    Accept: firefoxAccept,
    'Accept-Language': takeRandom(browserAcceptLanguages),
    ...takeFixedFetchHeaders(),
  };
};

export const takeBrowserHeaders = (): Record<string, string> =>
  Math.random() < 0.5 ? buildChromiumHeaders() : buildFirefoxHeaders();
