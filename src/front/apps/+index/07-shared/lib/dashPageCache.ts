import { checkIsNotNil } from 'shared/utils/checkIs';

/**
 * Browser Cache Storage bucket for the dash-gated dashboard page chunks.
 * Keep in sync with the `dash-page-cache` runtime route in src/sw.ts.
 */
export const dashPageCacheName = 'dash-page-cache';

/** Page chunks are built with this `assets/` prefix (see chunkFileNames in vite.config.ts). */
export const dashPageChunkUrlMarker = '/assets/dash-page-';

/** Сообщение, которое клиент шлёт в service worker: закэшировать все чанки страниц дашборда. */
export const dashPageCacheMessageType = 'CACHE_DASH_PAGE_CHUNKS';

type DashPageManifestEntry = string | { url: string };

const takeDashPageManifestUrl = (entry: DashPageManifestEntry) => {
  if (typeof entry === 'string') return null;

  const url = entry.url.startsWith('/') ? entry.url : `/${entry.url}`;

  return url.includes(dashPageChunkUrlMarker) ? entry.url : null;
};

export const cacheDashPageChunks = async (manifest: DashPageManifestEntry[], scope: string) => {
  const chunkUrls = manifest.map(takeDashPageManifestUrl).filter(checkIsNotNil);

  if (!chunkUrls.length) return;

  const cache = await caches.open(dashPageCacheName);
  const pageUrls = chunkUrls.map(url => new URL(url, scope).href);
  const uncachedUrls = (await Promise.all(pageUrls.map(async url => ((await cache.match(url)) ? null : url)))).filter(
    checkIsNotNil,
  );
  const results = await Promise.allSettled(uncachedUrls.map(url => cache.add(url)));

  results.forEach((result, index) => {
    if (result.status === 'rejected')
      console.error(`Failed to cache dash-page chunk: ${uncachedUrls[index]}`, result.reason);
  });

  const pageUrlSet = new Set(pageUrls);
  const staleRequests = (await cache.keys()).filter(({ url }) => !pageUrlSet.has(url));

  await Promise.all(staleRequests.map(request => cache.delete(request)));
};
