import { currentLangiAtom, translateTop } from '#basis/locale';
import { makeToastKOMoodConfig, makeToastOKMoodConfig } from '#shared/ui/modal';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { localizeBackLocaleErrorPayload } from 'shared/utils/locale/backLocaleError';
import { toast } from 'sonner';
import { indexSshActiveSessionAtom, indexSshFormOpenAtom, type IndexSshSavedConnection } from '../model/model';
import { indexSshBridgeConnection } from './sshBridge';
import { IndexSshBridgeUnavailableError } from './sshBridgeSendGate';
import { indexSshRememberOpenTab } from './sshOpenTabs';
import { indexSshAddTab, indexSshMaxRetries, indexSshPatchTab, indexSshSetTabParams } from './sshTabs';
import { indexSshSaveConnection, takeIndexSshMatchingConnectionKey } from './saved';

type IndexSshConnectOptions = IndexSshSavedConnection & {
  remember: boolean;
  savedKey?: number;
};

export const indexSshConnect = async ({
  name,
  host,
  port,
  login,
  password,
  fingerprint,
  remember,
  savedKey,
}: IndexSshConnectOptions) => {
  let connection: Awaited<ReturnType<typeof indexSshBridgeConnection.connect>>;

  try {
    connection = await indexSshBridgeConnection.connect(
      {
        params: { host, port, login, password },
        expectedFingerprint: fingerprint,
      },
      'manual',
    );
  } catch (error) {
    if (error instanceof IndexSshBridgeUnavailableError) {
      toast(translateTop(TopKey.SshBridgeUnavailable), makeToastKOMoodConfig());
      return false;
    }

    const errorText = localizeBackLocaleErrorPayload('' + error, currentLangiAtom.get());
    toast(translateTop(TopKey.SshConnectionError, { e: errorText }), makeToastKOMoodConfig());
    return false;
  }

  toast(translateTop(TopKey.SshConnected), makeToastOKMoodConfig());

  const tab = indexSshAddTab({ name, host, port, login, password, fingerprint }, savedKey ?? null);
  const value = { name, host, port, login, password, fingerprint: connection.fingerprint };

  indexSshSetTabParams(tab.id, { params: value, expectedFingerprint: connection.fingerprint });
  indexSshPatchTab(tab.id, {
    bridgeId: connection.id,
    isOpen: true,
    status: 'connected',
    retriesLeft: indexSshMaxRetries,
  });
  indexSshActiveSessionAtom.set(tab.id);
  indexSshFormOpenAtom.set(false);

  if (savedKey != null) await indexSshRememberOpenTab(savedKey).catch(() => {});

  const shouldRotate = savedKey != null && connection.fingerprint !== fingerprint;
  if (!remember && !shouldRotate) return true;

  try {
    const rowKey = savedKey ?? (remember ? takeIndexSshMatchingConnectionKey(value) : null);
    const savedRowKey = await indexSshSaveConnection(value, rowKey);

    if (remember && typeof savedRowKey === 'number') {
      indexSshPatchTab(tab.id, { savedKey: savedRowKey });
      await indexSshRememberOpenTab(savedRowKey);
    }
  } catch {
    toast(translateTop(TopKey.SshSaveError), makeToastKOMoodConfig());
  }

  return true;
};
