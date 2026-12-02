import {
  indexSshAccountKeyAtom,
  indexSshConnectionsAtom,
  indexSshCryptoKeyAtom,
  type IndexSshSavedConnection,
  type IndexSshStoredConnection,
} from '../model/model';
import { indexSshWriteAccountBlob } from './accounts';

const writeConnections = async (connections: IndexSshStoredConnection[]) => {
  const accountKey = indexSshAccountKeyAtom.get();
  const key = indexSshCryptoKeyAtom.get();
  if (accountKey == null || key == null) throw 'ssh account is locked';

  await indexSshWriteAccountBlob(accountKey, key, connections);
  indexSshConnectionsAtom.set(connections);
};

const nextConnectionKey = (connections: IndexSshStoredConnection[]) =>
  connections.reduce((max, row) => Math.max(max, row.key), 0) + 1;

export const takeIndexSshSavedConnections = () => indexSshConnectionsAtom.get();

export const takeIndexSshMatchingConnectionKey = (value: IndexSshSavedConnection) =>
  takeIndexSshSavedConnections().find(
    row => row.value.host === value.host && row.value.port === value.port && row.value.login === value.login,
  )?.key ?? null;

export const indexSshSaveConnection = async (value: IndexSshSavedConnection, rowKey: number | null = null) => {
  const current = indexSshConnectionsAtom.get();
  const key = rowKey ?? nextConnectionKey(current);
  const exists = current.some(row => row.key === key);
  const connections = exists
    ? current.map(row => (row.key === key ? { key, value } : row))
    : [...current, { key, value }];

  await writeConnections(connections);

  return key;
};

export const indexSshForgetConnection = async (rowKey: number) => {
  const connections = indexSshConnectionsAtom.get().filter(row => row.key !== rowKey);

  await writeConnections(connections);
};
