import { translateTop } from '#basis/locale';
import { indexIDB } from '$index/shared/state';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import type { IndexSshSavedConnection, IndexSshStoredConnection, IndexSshUnlockedAccount } from '../model/model';
import {
  indexSshDecryptConnection,
  indexSshDeriveKeyFromPassword,
  indexSshEncryptConnection,
  indexSshMakeVaultSalt,
} from './crypto';

export const takeIndexSshAccounts = () => indexIDB.tb.sshAccounts.toArray();

const addAccountRow = async (name: string, salt: Uint8Array, blob: Uint8Array) => {
  const accountKey = await indexIDB.tb.sshAccounts.add({ name, salt, blob });
  if (typeof accountKey !== 'number') throw 'ssh account key is not a number';

  return accountKey;
};

export const indexSshUnlockAccount = async (accountKey: number, password: string): Promise<IndexSshUnlockedAccount> => {
  const account = await indexIDB.tb.sshAccounts.get(accountKey);
  if (account == null) throw 'ssh account not found';

  const key = await indexSshDeriveKeyFromPassword(password, account.salt);
  const connections = await indexSshDecryptConnection<IndexSshStoredConnection[]>(account.blob, key);

  return { accountKey, key, connections };
};

export const indexSshCreateAccount = async (name: string, password: string): Promise<IndexSshUnlockedAccount> => {
  const salt = indexSshMakeVaultSalt();
  const key = await indexSshDeriveKeyFromPassword(password, salt);
  const blob = await indexSshEncryptConnection([], key);
  const accountKey = await addAccountRow(name, salt, blob);

  return { accountKey, key, connections: [] };
};

export const indexSshWriteAccountBlob = async (
  accountKey: number,
  key: CryptoKey,
  connections: IndexSshStoredConnection[],
) => {
  const blob = await indexSshEncryptConnection(connections, key);
  await indexIDB.tb.sshAccounts.update(accountKey, { blob });
};

export const indexSshMigrateLegacyVault = async (password: string): Promise<IndexSshUnlockedAccount | null> => {
  if ((await indexIDB.tb.sshAccounts.count()) > 0) return null;

  const rows = await indexIDB.tb.sshConnections.toArray();
  if (!rows.length) return null;

  const vaultSalt = await indexIDB.get.sshVaultSalt();
  if (vaultSalt == null) return null;

  const key = await indexSshDeriveKeyFromPassword(password, vaultSalt);
  const connections = await Promise.all(
    rows.map(async row => ({
      key: row.key,
      value: await indexSshDecryptConnection<IndexSshSavedConnection>(row.envelope, key),
    })),
  );
  const blob = await indexSshEncryptConnection(connections, key);
  const accountKey = await addAccountRow(translateTop(TopKey.SshMainAccount), vaultSalt, blob);
  const legacyTabs = await indexIDB.tb.sshOpenTabs.filter(row => row.accountKey == null).toArray();

  await Promise.all(legacyTabs.map(row => indexIDB.tb.sshOpenTabs.update(row.key, { accountKey })));
  await indexIDB.tb.sshConnections.bulkDelete(rows.map(row => row.key));
  await indexIDB.remove.sshVaultSalt();

  return { accountKey, key, connections };
};
