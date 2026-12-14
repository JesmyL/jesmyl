import { authIDB } from '../state/auth-idb';
import { indexTsjrpcClientMethods } from '../tsjrpc/tsjrpc.methods';
import { PushLogoutEvent } from 'shared/model/index/push.model';
import { takeLocalPushSubscription, unsubscribePushSubscription } from './push-local.utils';

const logoutPushEventTimeout = 4_000;

export const sendLogoutPushEvent = (event: PushLogoutEvent) =>
  indexTsjrpcClientMethods.unsubscribePushOnLogout(event, { timeout: logoutPushEventTimeout });

export const flushPendingLogoutEvent = async () => {
  const event = await authIDB.get.pendingLogoutEvent();
  if (event === null) return true;

  try {
    await sendLogoutPushEvent(event);
  } catch {
    return false;
  }

  await authIDB.remove.pendingLogoutEvent();

  return true;
};

export const stopPushOnLogout = async () => {
  const subscription = await takeLocalPushSubscription();
  if (subscription === null) return;

  await unsubscribePushSubscription(subscription);

  const token = await authIDB.get.token();
  if (token === null) return;

  const event = { token, endpoint: subscription.endpoint };

  try {
    await sendLogoutPushEvent(event);
  } catch {
    await authIDB.set.pendingLogoutEvent(event);
  }
};
