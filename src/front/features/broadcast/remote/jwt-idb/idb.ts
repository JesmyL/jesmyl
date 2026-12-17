import { DexieDB } from '#shared/lib/DexieDB';

export const storedJwtKeyPrefix = 'remote-bro:jwt:';

export type RemoteBroadcastJwtRow = {
  host: string;
  token: string;
};

export const remoteBroadcastJwtIDB = new DexieDB<{ jwts: RemoteBroadcastJwtRow[] }>('remote-bro', {
  jwts: { host: true },
});
