import { wipeReloadGuard } from '#shared/lib/DexieDB';
import { indexAppVersionLabelWipeCmIdb } from './wipeCmIdb';
import { indexAppVersionLabelWipeDexieDatabases } from './wipeDexieDatabases';
import { indexAppVersionLabelWipeIndexIdb } from './wipeIndexIdb';
import { indexAppVersionLabelWipeLocalStorage } from './wipeLocalStorage';

const wipeCacheBuckets = (cacheNames: string[]) => Promise.all(cacheNames.map(cacheName => caches.delete(cacheName)));

export const indexAppVersionLabelWipeAppData = async (cacheNames: string[]) => {
  wipeReloadGuard.isActive = true;

  try {
    await wipeCacheBuckets(cacheNames);
    await indexAppVersionLabelWipeDexieDatabases();
    await indexAppVersionLabelWipeIndexIdb();
    await indexAppVersionLabelWipeCmIdb();
    indexAppVersionLabelWipeLocalStorage();
  } finally {
    wipeReloadGuard.isActive = false;
  }
};
