import type { IndexSshUnlockedAccount } from '../model/model';
import { indexSshAccountKeyAtom, indexSshConnectionsAtom, indexSshCryptoKeyAtom } from '../model/model';
import { indexSshRestoreTabs } from './restoreSshTabs';
import { indexSshBridgeConnection } from './sshBridge';

export const indexSshStartAccountSession = (unlocked: IndexSshUnlockedAccount | null) => {
  if (unlocked == null) throw 'ssh account is not selected';

  indexSshCryptoKeyAtom.set(unlocked.key);
  indexSshAccountKeyAtom.set(unlocked.accountKey);
  indexSshConnectionsAtom.set(unlocked.connections);
  indexSshBridgeConnection.start();
  void indexSshRestoreTabs(unlocked.accountKey, unlocked.connections);
};
