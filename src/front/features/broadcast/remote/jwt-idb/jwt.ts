import { remoteBroadcastJwtIDB } from './idb';
import { legacyMigration } from './migrate';

export const takeRemoteBroadcastJwt = async (host = location.host): Promise<string | null> => {
  try {
    await legacyMigration;
    const row = await remoteBroadcastJwtIDB.tb.jwts.get(host);
    if (!row) return null;
    return row.token;
  } catch {
    return null;
  }
};

export const saveRemoteBroadcastJwt = async (token: string, host = location.host): Promise<void> => {
  try {
    await legacyMigration;
    await remoteBroadcastJwtIDB.tb.jwts.put({ host, token });
  } catch {
    return;
  }
};
