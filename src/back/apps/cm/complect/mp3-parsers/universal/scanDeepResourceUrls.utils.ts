import { makeRegExp } from 'regexpert';

const maxDeepScanResources = 15;

const takeResourceUrl = (raw: string, origin: string) => {
  try {
    const url = new URL(raw, origin);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;

    const pathname = url.pathname.toLowerCase();
    if (!pathname.endsWith('.js') && !pathname.endsWith('.json')) return null;

    return url.toString();
  } catch {
    return null;
  }
};

export const scanDeepResourceUrls = (html: string, origin: string): string[] => {
  const urls = new Set<string>();
  const candidates =
    html.match(
      makeRegExp('/[^\\s"\'<>()\\\\,;`=?]+\\.(?:json|js)(?:\\?[^\\s"\'<>()\\\\,;`]*)?(?![A-Za-z0-9_.-])/gi'),
    ) ?? [];

  for (const raw of candidates) {
    if (urls.size >= maxDeepScanResources) break;

    const url = takeResourceUrl(raw, origin);
    if (url) urls.add(url);
  }

  return Array.from(urls);
};
