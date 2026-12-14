import { translateBase } from '#basis/locale';
import { localeGroupsModifiedAtAtom } from '#basis/state/locale';
import { requestRemoteLocalesIfStale } from '#features/broadcast/remote/remote-locale';
import { otherFooterIconAtom } from '#basis/state/otherFooterIconAtom';
import { registerRemoteBroadcastClientBase } from '#basis/tsjrpc.electron/remote-broadcast.cli.base';
import { registerRemoteBroadcastRelay } from '#basis/tsjrpc.electron/remote-broadcast.relay';
import { soki } from '#shared/soki';
import { reloadSW } from '#shared/sw-register';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { schTsjrpcBaseClient } from '#widgets/schedule/tsjrpc/tsjrpc.base';
import { bibleInitialInvokes } from '$bible/shared/lib';
import { bibleTsjrpcBaseClient } from '$bible/shared/lib/tsjrpc';
import { cmEditorCacheMessageType, purgeCmEditorCache } from '$cm/shared/lib/cmEditorCache';
import { cmShareTsjrpcBaseClient } from '$cm/shared/tsjrpc';
import { dashPageCacheMessageType } from '$index/shared/lib/dashPageCache';
import { indexAdminPageCacheMessageType } from '$index/shared/lib/indexAdminPageCache';
import { flushPendingLogoutEvent } from '$index/shared/lib/push-logout.utils';
import { unsubscribeLocalPush } from '$index/shared/lib/push-local.utils';
import { resubscribePushIfGranted } from '$index/shared/lib/push-resubscribe.utils';
import { sshPageCacheMessageType } from '$index/shared/lib/sshPageCache';
import {
  authIDB,
  indexAppUserInfoDictAtom,
  indexDeviceEmojiAtom,
  indexDeviceIdAtom,
  indexIDB,
  indexUserAccessRightsAtom,
  lastUpdatedIconsMd5HashAtom,
  loadUserInfoDict,
} from '$index/shared/state';
import {
  indexTsjrpcBaseClient,
  indexTsjrpcClientMethods,
  registerSchLiveTsjrpcBaseClient,
  textTransferTsjrpcBaseClient,
} from '$index/shared/tsjrpc';
import { questionerAdminTsjrpcClientBase } from '$q/shared/tsjrpc/admin.tsjrpc';
import { qBlankCacheMessageType } from '$q/shared/lib/qBlankCache';
import { storagesStoresSharesTsjrpcBaseClient } from '$storages/shared/tsjrpc/tsjrpc.base';
import { DeviceId, UserInfoUnsecure, UserLogin } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { IndexAccessScopeRules } from 'shared/model/index/access-rights';
import { checkUserScopeAccessRight } from 'shared/utils/index/utils';
import { jversion } from 'shared/values';
import { toast } from 'sonner';
import { preloadUngatedLazyModules } from './lazy-preloads';
import { appInitEvent } from './store/triggers';

const hasCmEditRight = (rights: IndexAccessScopeRules) => checkUserScopeAccessRight(null, rights, 'cm', 'EDIT');
const hasGeneralAllRight = (rights: IndexAccessScopeRules) => checkUserScopeAccessRight(null, rights, 'general', 'ALL');
const hasDashDashRight = (rights: IndexAccessScopeRules) => checkUserScopeAccessRight(null, rights, 'dash', 'DASH');
const hasQEditURight = (rights: IndexAccessScopeRules) => checkUserScopeAccessRight(null, rights, 'q', 'EDIT', 'U');
const hasCmChordRight = (rights: IndexAccessScopeRules) => checkUserScopeAccessRight(null, rights, 'cm', 'CHORD', 'R');

let isCmEditorInvokesRun = false;
let isCmEditorCachePurgeScheduled = false;
let isSshPageInvokesRun = false;
let isDashPageInvokesRun = false;
let isIndexAdminInvokesRun = false;
let isQBlankInvokesRun = false;
let isChordPageInvokesRun = false;

const cacheCmEditorChunksInServiceWorker = () => {
  if (!('serviceWorker' in navigator)) return;

  const message = { type: cmEditorCacheMessageType };

  void navigator.serviceWorker.ready
    .then(registration => (navigator.serviceWorker.controller ?? registration.active)?.postMessage(message))
    .catch(() => null);
};

const runCmEditorInvokes = () => {
  if (isCmEditorInvokesRun) return;
  isCmEditorInvokesRun = true;

  void import('$cm+editor/app/EditorPage').catch(() => null);

  void Promise.all([
    import('$cm+editor/shared/lib/cm+editor-initial-invokes'),
    import('$cm+editor/shared/lib/cm-editor.tsjrpc.base'),
  ]).then(([{ cmEditorInitialInvokes }, { cmShareEditorTsjrpcBaseClient }]) => {
    cmShareEditorTsjrpcBaseClient.$$register();
    cmEditorInitialInvokes();
  });
};

const syncCmEditorAccess = (rights: IndexAccessScopeRules) => {
  if (hasCmEditRight(rights)) {
    isCmEditorCachePurgeScheduled = false;
    cacheCmEditorChunksInServiceWorker();
    runCmEditorInvokes();
    return;
  }

  if (hasCmChordRight(rights)) return;

  if (isCmEditorCachePurgeScheduled) return;

  isCmEditorCachePurgeScheduled = true;
  // A failed pass disarms the flag, so the next rights push retries the purge instead of silently skipping it.
  void purgeCmEditorCache().catch(() => (isCmEditorCachePurgeScheduled = false));
};

const cacheSshPageChunksInServiceWorker = () => {
  if (!('serviceWorker' in navigator)) return;

  const message = { type: sshPageCacheMessageType };

  void navigator.serviceWorker.ready
    .then(registration => (navigator.serviceWorker.controller ?? registration.active)?.postMessage(message))
    .catch(() => null);
};

const runSshPageInvokes = () => {
  if (isSshPageInvokesRun) return;
  isSshPageInvokesRun = true;

  void import('$index/pages/SshPage').catch(() => null);
};

const syncSshAccess = (userInfoDict: PRecord<UserLogin, UserInfoUnsecure> | null) => {
  void authIDB.get.auth().then(auth => {
    if (!auth.login) return;

    const userInfo = userInfoDict?.[auth.login];

    // Словарь ещё не загружен (старт офлайн или push в пути): решение откладывается до его появления.
    if (!userInfo) return;
    if (userInfo.r !== 'TOP') return;

    // Кэш и сохранённые подключения не удаляются при выходе или отзыве доступа — решение пользователя.
    cacheSshPageChunksInServiceWorker();
    runSshPageInvokes();
  });
};

const cacheGatedChunksInServiceWorker = (messageType: string) => {
  if (!('serviceWorker' in navigator)) return;

  const message = { type: messageType };

  void navigator.serviceWorker.ready
    .then(registration => (navigator.serviceWorker.controller ?? registration.active)?.postMessage(message))
    .catch(() => null);
};

const runDashPageInvokes = () => {
  if (isDashPageInvokesRun) return;
  isDashPageInvokesRun = true;

  void Promise.all([import('$index/pages/VisitsDashboardPage'), import('$index/pages/ReportRecipientsPage')]).catch(
    () => null,
  );
};

const syncDashPageAccess = (rights: IndexAccessScopeRules) => {
  if (!hasDashDashRight(rights)) return;

  cacheGatedChunksInServiceWorker(dashPageCacheMessageType);
  runDashPageInvokes();
};

const runIndexAdminInvokes = () => {
  if (isIndexAdminInvokesRun) return;
  isIndexAdminInvokesRun = true;

  void Promise.all([
    import('$index/pages/UserListPage/ui/UserListPage'),
    import('$index/pages/NounPronsRedactorPage'),
    import('$index/widgets/Console/ui/Console'),
  ]).catch(() => null);
};

const syncIndexAdminAccess = (rights: IndexAccessScopeRules) => {
  if (!hasGeneralAllRight(rights)) return;

  cacheGatedChunksInServiceWorker(indexAdminPageCacheMessageType);
  runIndexAdminInvokes();
};

const runQBlankInvokes = () => {
  if (isQBlankInvokesRun) return;
  isQBlankInvokesRun = true;

  void import('$q/pages/BlankListPage/ui/Page').catch(() => null);
};

const syncQBlankAccess = (rights: IndexAccessScopeRules) => {
  if (!hasQEditURight(rights)) return;

  cacheGatedChunksInServiceWorker(qBlankCacheMessageType);
  runQBlankInvokes();
};

const runChordPageInvokes = () => {
  if (isChordPageInvokesRun) return;
  isChordPageInvokesRun = true;

  void import('$cm+editor/pages/ChordPage').catch(() => null);
};

const syncChordAccess = (rights: IndexAccessScopeRules) => {
  if (hasCmChordRight(rights)) runChordPageInvokes();
};

const loadUserInfoDictForAuthorizedUser = () =>
  void authIDB.get.auth().then(({ login }) => {
    if (!login) return;
    void loadUserInfoDict().catch(() => null);
  });

const checkFreshAppVersion = async () => {
  try {
    const freshVersion = await indexTsjrpcClientMethods.getFreshAppVersion_1(undefined, {
      aborter: new AbortController(),
      timeout: 20_000,
    });

    if (freshVersion.num === 0 || freshVersion.num === jversion.num) return;

    toast(freshVersion.text, {
      ...makeToastKOMoodConfig(),
      duration: Infinity,
      action: { label: translateBase(BaseLocaleKey.Update), onClick: reloadSW },
    });
  } catch (_e) {
    //
  }
};

export const appInitialInvokes = () => {
  const rights = indexUserAccessRightsAtom.get();

  registerRemoteBroadcastClientBase();
  registerRemoteBroadcastRelay();

  indexTsjrpcBaseClient.$$register();
  schTsjrpcBaseClient.$$register();
  registerSchLiveTsjrpcBaseClient();
  textTransferTsjrpcBaseClient.$$register();
  bibleTsjrpcBaseClient.$$register();
  cmShareTsjrpcBaseClient.$$register();
  storagesStoresSharesTsjrpcBaseClient.$$register();
  questionerAdminTsjrpcClientBase.$$register();

  void checkFreshAppVersion();

  bibleInitialInvokes();

  preloadUngatedLazyModules();

  syncCmEditorAccess(rights);
  syncSshAccess(indexAppUserInfoDictAtom.get());
  syncDashPageAccess(rights);
  syncIndexAdminAccess(rights);
  syncQBlankAccess(rights);
  syncChordAccess(rights);
  loadUserInfoDictForAuthorizedUser();
  // Rights may arrive after bootstrap (fresh login or server push `refreshAccessRights`),
  // so both the gated slice load and the cache purge follow the atom instead of a one-shot snapshot.
  indexUserAccessRightsAtom.subscribe(syncCmEditorAccess);
  indexUserAccessRightsAtom.subscribe(syncDashPageAccess);
  indexUserAccessRightsAtom.subscribe(syncIndexAdminAccess);
  indexUserAccessRightsAtom.subscribe(syncQBlankAccess);
  indexUserAccessRightsAtom.subscribe(syncChordAccess);
  indexAppUserInfoDictAtom.subscribe(syncSshAccess);
  soki.onAuthorizeEvent.listen(() => syncSshAccess(indexAppUserInfoDictAtom.get()));
  soki.onAuthorizeEvent.listen(async () => {
    await flushPendingLogoutEvent();
    await resubscribePushIfGranted().catch(() => null);
  });

  const getFreshes = async () => {
    appInitEvent.invoke();
    const lastModfiedAt = await indexIDB.get.lastModifiedAt();

    try {
      let isDeviceIdentityAssigned = false;

      const deviceId = indexDeviceIdAtom.get();
      if (deviceId === DeviceId.def) {
        indexDeviceIdAtom.set(await indexTsjrpcClientMethods.getDeviceId());
        isDeviceIdentityAssigned = true;
      }

      const deviceEmoji = indexDeviceEmojiAtom.get();
      if (!deviceEmoji) {
        indexDeviceEmojiAtom.set(await indexTsjrpcClientMethods.getDeviceEmoji());
        isDeviceIdentityAssigned = true;
      }

      if (isDeviceIdentityAssigned) void soki.refreshVisit();
    } catch (_e) {
      //
    }

    const iconPacks = (await indexIDB.tb.iconPacks.toArray()).map(({ key }) => key);

    await indexTsjrpcClientMethods.requestFreshes({
      lastModfiedAt,
      iconPacks,
      iconsMd5Hash: lastUpdatedIconsMd5HashAtom.get(),
      otherFooterIcon: otherFooterIconAtom.get(),
    });

    void indexTsjrpcClientMethods.requestFreshLocales({ mods: localeGroupsModifiedAtAtom.get() });
    void requestRemoteLocalesIfStale();
  };

  soki.onBeforeAuthorizeEvent.listen(() => indexIDB.remove.lastModifiedAt());
  soki.onAuthorizeEvent.listen(getFreshes);

  soki.listenOnConnectionOpenEvent(getFreshes);
  soki.listenOnConnectionOpenEvent(() => void flushPendingLogoutEvent());

  soki.onAuthorizeEvent.listen(async () => {
    await indexIDB.remove.lastModifiedAt();
  });

  soki.onTokenInvalidEvent.listen(async () => {
    await authIDB.remove.auth();
    await authIDB.remove.token();
    await unsubscribeLocalPush();
    syncSshAccess(indexAppUserInfoDictAtom.get());
  });
};
