import { checkIsNotNil } from 'shared/utils/checkIs';

/**
 * Browser Cache Storage bucket for the admin-gated user/console page chunks.
 * Keep in sync with the `index-admin-cache` runtime route in src/sw.ts.
 */
export const indexAdminPageCacheName = 'index-admin-cache';

/** Page chunks are built with this `assets/` prefix (see chunkFileNames in vite.config.ts). */
export const indexAdminPageChunkUrlMarker = '/assets/index-admin-';

/** Сообщение, которое клиент шлёт в service worker: закэшировать все чанки админских страниц. */
export const indexAdminPageCacheMessageType = 'CACHE_INDEX_ADMIN_CHUNKS';

type IndexAdminPageManifestEntry = string | { url: string };

const takeIndexAdminPageManifestUrl = (entry: IndexAdminPageManifestEntry) => {
  if (typeof entry === 'string') return null;

  const url = entry.url.startsWith('/') ? entry.url : `/${entry.url}`;

  return url.includes(indexAdminPageChunkUrlMarker) ? entry.url : null;
};

export const cacheIndexAdminChunks = async (manifest: IndexAdminPageManifestEntry[], scope: string) => {
  const chunkUrls = manifest.map(takeIndexAdminPageManifestUrl).filter(checkIsNotNil);

  if (!chunkUrls.length) return;

  const cache = await caches.open(indexAdminPageCacheName);
  const pageUrls = chunkUrls.map(url => new URL(url, scope).href);
  const uncachedUrls = (await Promise.all(pageUrls.map(async url => ((await cache.match(url)) ? null : url)))).filter(
    checkIsNotNil,
  );
  const results = await Promise.allSettled(uncachedUrls.map(url => cache.add(url)));

  results.forEach((result, index) => {
    if (result.status === 'rejected')
      console.error(`Failed to cache index-admin chunk: ${uncachedUrls[index]}`, result.reason);
  });

  const pageUrlSet = new Set(pageUrls);
  const staleRequests = (await cache.keys()).filter(({ url }) => !pageUrlSet.has(url));

  await Promise.all(staleRequests.map(request => cache.delete(request)));
};
