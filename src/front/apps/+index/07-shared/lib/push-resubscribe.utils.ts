import { takeLocalPushSubscription } from './push-local.utils';
import { subscribePush } from './push-subscribe.utils';

export const resubscribePushIfGranted = async () => {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  if (await takeLocalPushSubscription()) return false;

  return await subscribePush();
};
