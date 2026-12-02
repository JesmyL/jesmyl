import { currentLangiAtom, translateTop } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { localizeBackLocaleErrorPayload } from 'shared/utils/locale/backLocaleError';
import { toast } from 'sonner';
import { indexSshBridgeConnection } from './sshBridge';
import {
  indexSshClearRetryTimer,
  indexSshFindTab,
  indexSshMaxRetries,
  indexSshPatchTab,
  indexSshSetTabParams,
  indexSshSetRetryTimer,
  takeIndexSshTabParams,
} from './sshTabs';

const retryDelays = [500, 1000, 2000];
const connectingTabs = new Set<number>();
const lastErrors = new Map<number, string>();

const markFailed = (tabId: number) => {
  const errorText = lastErrors.get(tabId);
  indexSshPatchTab(tabId, { status: 'failed', isOpen: false, bridgeId: null });

  if (errorText == null) return;
  toast(translateTop(TopKey.SshConnectionError, { e: errorText }), makeToastKOMoodConfig());
};

export const indexSshScheduleRetry = (tabId: number) => {
  const tab = indexSshFindTab(tabId);
  if (tab == null) return;
  if (tab.retriesLeft <= 0) return markFailed(tabId);

  const delay = retryDelays[indexSshMaxRetries - tab.retriesLeft] ?? retryDelays[retryDelays.length - 1];
  indexSshPatchTab(tabId, { retriesLeft: tab.retriesLeft - 1, status: 'connecting', isOpen: false });
  indexSshClearRetryTimer(tabId);
  indexSshSetRetryTimer(
    tabId,
    setTimeout(() => {
      indexSshClearRetryTimer(tabId);
      void indexSshConnectTab(tabId);
    }, delay),
  );
};

export const indexSshConnectTab = async (tabId: number) => {
  const stored = takeIndexSshTabParams(tabId);
  if (stored == null || indexSshFindTab(tabId) == null || connectingTabs.has(tabId)) return false;

  connectingTabs.add(tabId);

  try {
    const { id, fingerprint } = await indexSshBridgeConnection.connect(stored, 'auto');

    if (indexSshFindTab(tabId) == null) {
      indexSshBridgeConnection.disconnect({ id });
      return false;
    }

    indexSshClearRetryTimer(tabId);
    lastErrors.delete(tabId);
    indexSshSetTabParams(tabId, { params: { ...stored.params, fingerprint }, expectedFingerprint: fingerprint });
    indexSshPatchTab(tabId, { bridgeId: id, isOpen: true, status: 'connected', retriesLeft: indexSshMaxRetries });

    return true;
  } catch (error) {
    if (indexSshFindTab(tabId) == null) return false;

    // WS закрыт — попытка не тратится: вкладка переподключится при восстановлении моста (onOpen).
    if (!indexSshBridgeConnection.isOpen()) {
      indexSshPatchTab(tabId, { bridgeId: null, isOpen: false, status: 'connecting' });
      return false;
    }

    lastErrors.set(tabId, localizeBackLocaleErrorPayload('' + error, currentLangiAtom.get()));
    indexSshScheduleRetry(tabId);

    return false;
  } finally {
    connectingTabs.delete(tabId);
  }
};

export const indexSshRetryTab = (tabId: number) => {
  indexSshPatchTab(tabId, { retriesLeft: indexSshMaxRetries, status: 'connecting' });
  void indexSshConnectTab(tabId);
};
