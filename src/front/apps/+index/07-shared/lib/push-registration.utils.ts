import { makeRegExp } from 'regexpert';
import { checkIsObject } from 'shared/utils/checkIs';

const vapidBase64SymbolsReg = makeRegExp('/[-_]/g');

export const takePushRegistration = async () => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return null;

  return await navigator.serviceWorker.ready;
};

export const toApplicationServerKey = (vapidPublicKey: string) => {
  const padding = '='.repeat((4 - (vapidPublicKey.length % 4)) % 4);
  const base64 = (vapidPublicKey + padding).replace(vapidBase64SymbolsReg, symbol => (symbol === '-' ? '+' : '/'));

  return Uint8Array.from(atob(base64), symbol => symbol.charCodeAt(0));
};

export const takeNotificationPermission = async (): Promise<NotificationPermission> => {
  const currentPermission = Notification.permission;

  if (currentPermission !== 'default') return currentPermission;

  return await new Promise<NotificationPermission>(resolve => {
    const requestResult: unknown = Notification.requestPermission(resolve);

    if (requestResult instanceof Promise) void requestResult.then(resolve, () => resolve(Notification.permission));
    else setTimeout(resolve, 0, Notification.permission);
  });
};

export const checkIsPermissionDeniedError = (error: unknown) =>
  checkIsObject(error) && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError');
