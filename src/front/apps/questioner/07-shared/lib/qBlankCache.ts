import { checkIsNotNil } from 'shared/utils/checkIs';

/**
 * Browser Cache Storage bucket for the questioner-gated blank list page chunks.
 * Keep in sync with the `q-blank-cache` runtime route in src/sw.ts.
 */
export const qBlankCacheName = 'q-blank-cache';

/** Page chunks are built with this `assets/` prefix (see chunkFileNames in vite.config.ts). */
export const qBlankChunkUrlMarker = '/assets/q-blank-';

/** Сообщение, которое клиент шлёт в service worker: закэшировать все чанки страницы списка бланков. */
export const qBlankCacheMessageType = 'CACHE_Q_BLANK_CHUNKS';

type QBlankManifestEntry = string | { url: string };

const takeQBlankManifestUrl = (entry: QBlankManifestEntry) => {
  if (typeof entry === 'string') return null;

  const url = entry.url.startsWith('/') ? entry.url : `/${entry.url}`;

  return url.includes(qBlankChunkUrlMarker) ? entry.url : null;
};

export const cacheQBlankChunks = async (manifest: QBlankManifestEntry[], scope: string) => {
  const chunkUrls = manifest.map(takeQBlankManifestUrl).filter(checkIsNotNil);

  if (!chunkUrls.length) return;

  const cache = await caches.open(qBlankCacheName);
  const pageUrls = chunkUrls.map(url => new URL(url, scope).href);
  const uncachedUrls = (await Promise.all(pageUrls.map(async url => ((await cache.match(url)) ? null : url)))).filter(
    checkIsNotNil,
  );
  const results = await Promise.allSettled(uncachedUrls.map(url => cache.add(url)));

  results.forEach((result, index) => {
    if (result.status === 'rejected')
      console.error(`Failed to cache q-blank chunk: ${uncachedUrls[index]}`, result.reason);
  });

  const pageUrlSet = new Set(pageUrls);
  const staleRequests = (await cache.keys()).filter(({ url }) => !pageUrlSet.has(url));

  await Promise.all(staleRequests.map(request => cache.delete(request)));
};
