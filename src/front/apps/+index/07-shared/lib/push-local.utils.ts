export const takeLocalPushSubscription = async () => {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;

    const registration = await navigator.serviceWorker.getRegistration();

    return (await registration?.pushManager.getSubscription()) ?? null;
  } catch {
    return null;
  }
};

export const unsubscribePushSubscription = async (subscription: PushSubscription) => {
  try {
    return await subscription.unsubscribe();
  } catch {
    return false;
  }
};

export const unsubscribeLocalPush = async () => {
  const subscription = await takeLocalPushSubscription();

  if (subscription === null) return false;

  return await unsubscribePushSubscription(subscription);
};
