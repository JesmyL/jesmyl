import { translateTop } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { toast } from 'sonner';
import { indexSshSessionsAtom } from '../model/model';
import { indexSshBridgeConnection } from './sshBridge';
import { indexSshConnectTab, indexSshScheduleRetry } from './sshReconnect';
import {
  indexSshAppendOutput,
  indexSshFindTabByBridgeId,
  indexSshHasTabParams,
  indexSshMaxRetries,
  indexSshPatchTab,
} from './sshTabs';

indexSshBridgeConnection.setHandlers({
  onOpen: () => {
    indexSshSessionsAtom.get().forEach(tab => {
      if (!indexSshHasTabParams(tab.id)) return;

      indexSshPatchTab(tab.id, {
        bridgeId: null,
        isOpen: false,
        status: 'connecting',
        retriesLeft: indexSshMaxRetries,
      });
      void indexSshConnectTab(tab.id);
    });
  },
  onClose: () => {
    indexSshSessionsAtom.get().forEach(tab => {
      if (!indexSshHasTabParams(tab.id)) return;
      indexSshPatchTab(tab.id, { bridgeId: null, isOpen: false });
    });
  },
  onOutput: ({ id, chunk }) => indexSshAppendOutput(id, chunk),
  onClosed: ({ id }) => {
    const tab = indexSshFindTabByBridgeId(id);
    if (tab == null) return;

    indexSshPatchTab(tab.id, { bridgeId: null, isOpen: false });
    toast(translateTop(TopKey.SshSessionClosed), makeToastKOMoodConfig());
    indexSshScheduleRetry(tab.id);
  },
});
