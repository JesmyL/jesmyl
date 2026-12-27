import { decodeTextTokens } from './decodeTextTokens.utils';
import { extractHttpUrlStrings } from './extractHttpUrlStrings.utils';
import { resolveRelativeAudioLink, takeAudioUrl } from './takeAudioUrl.utils';

const collectAbsoluteAudioLinks = (text: string, links: Set<string>) => {
  extractHttpUrlStrings(text).forEach(raw => {
    const url = takeAudioUrl(raw);
    if (url) links.add(url.toString());
  });
};

export const scanTextTrackLinks = (text: string, origin: string): string[] => {
  const links = new Set<string>();
  collectAbsoluteAudioLinks(text, links);

  decodeTextTokens(text).forEach(decoded => {
    collectAbsoluteAudioLinks(decoded, links);

    const relativeLink = resolveRelativeAudioLink(decoded, origin);
    if (relativeLink) links.add(relativeLink);
  });

  return Array.from(links);
};
