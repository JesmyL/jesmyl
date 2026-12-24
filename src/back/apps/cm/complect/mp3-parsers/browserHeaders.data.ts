export const browserVersions = [
  92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116,
  117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139,
  140, 141,
];

export const userAgentPrefix = 'Mozilla/5.0 (';
export const chromiumUserAgentTail = ') AppleWebKit/537.36 (KHTML, like Gecko) Chrome/';
export const chromiumUserAgentVersionSuffix = '.0.0.0 Safari/537.36';
export const firefoxUserAgentTail = ') Gecko/20100101 Firefox/';

export const chromiumPlatforms = [
  { userAgent: 'Windows NT 10.0; Win64; x64', clientHint: '"Windows"' },
  { userAgent: 'Macintosh', clientHint: '"macOS"' },
  { userAgent: 'X11; Linux', clientHint: '"Linux"' },
];

const chromiumHtmlAcceptPrefix = 'text/html,application/xhtml+xml,application/xml;q=0.9,';
const chromiumImageAcceptBlock = 'image/avif,image/webp,';
const chromiumAnyAcceptTail = '*/*;q=0.8';
const chromiumAvifAcceptBlock = `${chromiumImageAcceptBlock}image/apng,${chromiumAnyAcceptTail}`;

export const chromiumAccepts = [
  `${chromiumHtmlAcceptPrefix}${chromiumAvifAcceptBlock},application/signed-exchange;v=b3;q=0.7`,
  `${chromiumHtmlAcceptPrefix}${chromiumAvifAcceptBlock}`,
  `${chromiumHtmlAcceptPrefix}image/webp,${chromiumAnyAcceptTail}`,
];

export const firefoxAccept = `${chromiumHtmlAcceptPrefix}${chromiumImageAcceptBlock}${chromiumAnyAcceptTail}`;
