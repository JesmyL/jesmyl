import { atom } from 'atomaric';

export type IndexSshTabStatus = 'connecting' | 'connected' | 'failed';
export type IndexSshBridgeState = 'connecting' | 'connected' | 'unavailable';

export type IndexSshSession = {
  id: number;
  bridgeId: number | null;
  savedKey: number | null;
  title: string;
  output: string;
  isOpen: boolean;
  status: IndexSshTabStatus;
  retriesLeft: number;
};

export type IndexSshSavedConnection = {
  name?: string;
  host: string;
  port: number;
  login: string;
  password: string;
  fingerprint?: string;
};

export type IndexSshStoredConnection = {
  key: number;
  value: IndexSshSavedConnection;
};

export type IndexSshUnlockedAccount = {
  accountKey: number;
  key: CryptoKey;
  connections: IndexSshStoredConnection[];
};

export const indexSshCryptoKeyAtom = atom<CryptoKey | null>(null);
export const indexSshAccountKeyAtom = atom<number | null>(null);
export const indexSshConnectionsAtom = atom<IndexSshStoredConnection[]>([]);
export const indexSshSessionsAtom = atom<IndexSshSession[]>([]);
export const indexSshActiveSessionAtom = atom<number | null>(null);
export const indexSshFormOpenAtom = atom(false);
export const indexSshEditingKeyAtom = atom<number | null>(null);
export const indexSshBridgeStateAtom = atom<IndexSshBridgeState>('connecting');
