import { remoteBroadcastJwtIDB, storedJwtKeyPrefix } from './idb';

// ToDo временный код от версии 1390
const migrateLegacyRemoteBroadcastJwts = async () => {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index)).filter(
      (key): key is string => key != null && key.startsWith(storedJwtKeyPrefix),
    );

    for (const key of keys) {
      try {
        const token = localStorage.getItem(key);
        if (token) await remoteBroadcastJwtIDB.tb.jwts.put({ host: key.slice(storedJwtKeyPrefix.length), token });
        localStorage.removeItem(key);
      } catch {
        continue;
      }
    }
  } catch {
    return;
  }
};

export const legacyMigration = migrateLegacyRemoteBroadcastJwts();
