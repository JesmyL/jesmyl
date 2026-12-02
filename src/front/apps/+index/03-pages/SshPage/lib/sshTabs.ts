import {
  indexSshActiveSessionAtom,
  indexSshSessionsAtom,
  type IndexSshSavedConnection,
  type IndexSshSession,
} from '../model/model';
import { indexSshBridgeConnection } from './sshBridge';
import { indexSshForgetOpenTab } from './sshOpenTabs';

export const indexSshMaxRetries = 3;

const maxStoredOutputLength = 100_000;
let nextTabId = 1;

const tabParams = new Map<number, { params: IndexSshSavedConnection; expectedFingerprint?: string }>();
const retryTimers = new Map<number, ReturnType<typeof setTimeout>>();

export const indexSshFindTab = (tabId: number) => indexSshSessionsAtom.get().find(session => session.id === tabId);

export const indexSshFindTabByBridgeId = (bridgeId: number) =>
  indexSshSessionsAtom.get().find(session => session.bridgeId === bridgeId);

export const indexSshPatchTab = (tabId: number, patch: Partial<IndexSshSession>) =>
  indexSshSessionsAtom.set(sessions =>
    sessions.map(session => (session.id === tabId ? { ...session, ...patch } : session)),
  );

export const indexSshAddTab = (value: IndexSshSavedConnection, savedKey: number | null) => {
  const tab: IndexSshSession = {
    id: nextTabId++,
    bridgeId: null,
    savedKey,
    title: `${value.host}:${value.port}`,
    output: '',
    isOpen: false,
    status: 'connecting',
    retriesLeft: indexSshMaxRetries,
  };

  tabParams.set(tab.id, { params: value, expectedFingerprint: value.fingerprint });
  indexSshSessionsAtom.set(sessions => [...sessions, tab]);

  return tab;
};

export const indexSshSetTabParams = (
  tabId: number,
  value: { params: IndexSshSavedConnection; expectedFingerprint?: string },
) => tabParams.set(tabId, value);

export const takeIndexSshTabParams = (tabId: number) => tabParams.get(tabId);

export const indexSshHasTabParams = (tabId: number) => tabParams.has(tabId);

export const indexSshRemoveTab = (tabId: number) => {
  const tab = indexSshFindTab(tabId);
  if (tab == null) return;

  if (tab.bridgeId != null) indexSshBridgeConnection.disconnect({ id: tab.bridgeId });
  if (tab.savedKey != null) void indexSshForgetOpenTab(tab.savedKey);

  tabParams.delete(tabId);
  indexSshClearRetryTimer(tabId);

  const rest = indexSshSessionsAtom.get().filter(session => session.id !== tabId);
  indexSshSessionsAtom.set(rest);
  if (indexSshActiveSessionAtom.get() === tabId) indexSshActiveSessionAtom.set(rest[0]?.id ?? null);
};

export const indexSshAppendOutput = (bridgeId: number, chunk: string) =>
  indexSshSessionsAtom.set(sessions =>
    sessions.map(session => {
      if (session.bridgeId !== bridgeId) return session;

      const output = session.output + chunk;

      return {
        ...session,
        output: output.length > maxStoredOutputLength ? output.slice(-maxStoredOutputLength) : output,
      };
    }),
  );

export const indexSshClearRetryTimer = (tabId: number) => {
  const timer = retryTimers.get(tabId);
  if (timer == null) return;

  clearTimeout(timer);
  retryTimers.delete(tabId);
};

export const indexSshSetRetryTimer = (tabId: number, timer: ReturnType<typeof setTimeout>) =>
  retryTimers.set(tabId, timer);
