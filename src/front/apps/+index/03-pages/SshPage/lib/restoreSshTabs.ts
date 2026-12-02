import { indexIDB } from '$index/shared/state';
import { indexSshSessionsAtom, type IndexSshStoredConnection } from '../model/model';
import { indexSshConnectTab } from './sshReconnect';
import { takeIndexSshOpenTabs } from './sshOpenTabs';
import { indexSshAddTab } from './sshTabs';
import './sshBridgeHandlers';

let isRestoreStarted = false;

export const indexSshRestoreTabs = async (accountKey: number, connections: IndexSshStoredConnection[]) => {
  if (isRestoreStarted) return;
  isRestoreStarted = true;

  try {
    const remembered = await takeIndexSshOpenTabs();
    const values = new Map(connections.map(row => [row.key, row.value]));
    const ownRows = remembered.filter(row => row.accountKey == null || row.accountKey === accountKey);

    await Promise.all(
      ownRows.map(async row => {
        if (!values.has(row.savedKey)) {
          await indexIDB.tb.sshOpenTabs.delete(row.key);
          return;
        }

        if (row.accountKey == null) await indexIDB.tb.sshOpenTabs.update(row.key, { accountKey });
      }),
    );

    const liveSavedKeys = new Set(indexSshSessionsAtom.get().map(session => session.savedKey));

    ownRows.forEach(row => {
      const value = values.get(row.savedKey);
      if (value == null || liveSavedKeys.has(row.savedKey)) return;

      void indexSshConnectTab(indexSshAddTab(value, row.savedKey).id);
    });
  } catch {
    isRestoreStarted = false;
  }
};
