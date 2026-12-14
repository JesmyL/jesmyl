import { indexTsjrpcClientMethods } from '../tsjrpc/tsjrpc.methods';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { translateBase } from 'shared/utils/locale/base';
import {
  checkIsPermissionDeniedError,
  takeNotificationPermission,
  takePushRegistration,
  toApplicationServerKey,
} from './push-registration.utils';

export const subscribePush = async () => {
  if ((await takeNotificationPermission()) === 'denied') return false;

  const registration = await takePushRegistration();
  if (registration === null) throw translateBase(BaseLocaleKey.SchedulePushSubscribeError);

  const vapidPublicKey = await indexTsjrpcClientMethods.getPushVapidPublicKey();
  const existingSubscription = await registration.pushManager.getSubscription();

  if (existingSubscription) await existingSubscription.unsubscribe();

  const subscription = await registration.pushManager
    .subscribe({
      userVisibleOnly: true,
      applicationServerKey: toApplicationServerKey(vapidPublicKey),
    })
    .catch((error: unknown) => {
      if (checkIsPermissionDeniedError(error)) return null;

      throw translateBase(BaseLocaleKey.SchedulePushSubscribeError);
    });

  if (subscription === null) return false;

  const { endpoint, keys } = subscription.toJSON();

  if (!endpoint || !keys?.p256dh || !keys.auth) throw translateBase(BaseLocaleKey.SchedulePushSubscribeError);

  await indexTsjrpcClientMethods.subscribePush({
    subscription: { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } },
  });

  return true;
};
