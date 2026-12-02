import { checkIsNotNil } from 'shared/utils/checkIs';

/**
 * Browser Cache Storage bucket for the TOP-gated SSH page chunks.
 * Keep in sync with the `ssh-page-cache` runtime route in src/sw.ts.
 */
export const sshPageCacheName = 'ssh-page-cache';

/** Page chunks are built with this `assets/` prefix (see chunkFileNames in vite.config.ts). */
export const sshPageChunkUrlMarker = '/assets/ssh-page-';

/** Сообщение, которое клиент шлёт в service worker: закэшировать все чанки SSH-страницы. */
export const sshPageCacheMessageType = 'CACHE_SSH_PAGE_CHUNKS';

type SshPageManifestEntry = string | { url: string };

const takeSshPageManifestUrl = (entry: SshPageManifestEntry) => {
  if (typeof entry === 'string') return null;

  const url = entry.url.startsWith('/') ? entry.url : `/${entry.url}`;

  return url.includes(sshPageChunkUrlMarker) ? entry.url : null;
};

export const cacheSshPageChunks = async (manifest: SshPageManifestEntry[], scope: string) => {
  const chunkUrls = manifest.map(takeSshPageManifestUrl).filter(checkIsNotNil);

  if (!chunkUrls.length) return;

  const cache = await caches.open(sshPageCacheName);
  const pageUrls = chunkUrls.map(url => new URL(url, scope).href);
  const uncachedUrls = (await Promise.all(pageUrls.map(async url => ((await cache.match(url)) ? null : url)))).filter(
    checkIsNotNil,
  );
  const results = await Promise.allSettled(uncachedUrls.map(url => cache.add(url)));

  results.forEach((result, index) => {
    if (result.status === 'rejected')
      console.error(`Failed to cache ssh-page chunk: ${uncachedUrls[index]}`, result.reason);
  });

  const pageUrlSet = new Set(pageUrls);
  const staleRequests = (await cache.keys()).filter(({ url }) => !pageUrlSet.has(url));

  await Promise.all(staleRequests.map(request => cache.delete(request)));
};
