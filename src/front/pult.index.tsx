import '#basis/config/atomaric';
import { logFrontErrors } from '#basis/lib/error-catcher';
import '#basis/locale';
import { localeGroupsModifiedAtAtom, takeBaseLanguageAtom } from '#basis/state/locale';
import { requestRemoteLocalesIfStale } from '#features/broadcast/remote/remote-locale';
import { renderApplication } from '#shared/lib/renders';
import { soki } from '#shared/soki';
import '$app/App.scss';
import { appInitEvent, localeForceUpdateAtom } from '$app/store/triggers';
import '$app/tw.css';
import { authIDB } from '$index/shared/state';
import { unsubscribeLocalPush } from '$index/shared/lib/push-local.utils';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc/tsjrpc.methods';
import { indexTsjrpcBaseClient } from '$index/shared/tsjrpc/tsjrpc.shares';
import { PultApp } from '$remote/PultApp';
import { AtomaricLocalStorage, configureAtomaric } from 'atomaric';
import { produce } from 'immer';
import React, { useSyncExternalStore } from 'react';
import { setSharedPolyfills } from 'shared/utils';

configureAtomaric({
  useSyncExternalStore,
  keyPathSeparator: '/',
  produce,
  storage: new AtomaricLocalStorage(),
});

setSharedPolyfills();
logFrontErrors();

indexTsjrpcBaseClient.$$register();
appInitEvent.invoke();

takeBaseLanguageAtom().subscribe(() => localeForceUpdateAtom.do.increment());

const requestLocales = () => {
  void indexTsjrpcClientMethods.requestFreshLocales({ mods: localeGroupsModifiedAtAtom.get() });
  void requestRemoteLocalesIfStale();
};

requestLocales();
soki.listenOnConnectionOpenEvent(requestLocales);
soki.onAuthorizeEvent.listen(requestLocales);
soki.onTokenInvalidEvent.listen(() => {
  authIDB.remove.auth();
  authIDB.remove.token();
  void unsubscribeLocalPush();
});

renderApplication(
  <React.StrictMode>
    <PultApp />
  </React.StrictMode>,
  document.getElementById('root'),
);
