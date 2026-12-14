import { translateBase } from '#basis/locale';
import { useAppNameContext } from '#basis/state/contexts';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { subscribePush } from '$index/shared/lib/push-subscribe.utils';
import { takePushRegistration } from '$index/shared/lib/push-registration.utils';
import { indexTsjrpcClientMethods } from '$index/shared/tsjrpc';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Bool } from 'shared/enums';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';

export const usePushSubscription = () => {
  const appName = useAppNameContext();
  const navigate = useNavigate();
  const [isSubscribed, setIsSubscribed] = useState<Bool | null>(null);
  const [mutedUntil, setMutedUntilState] = useState<number | nil>(null);
  const [isSilent, setIsSilentState] = useState<Bool>(Bool.False);

  useEffect(() => {
    let isMounted = true;

    void takePushRegistration()
      .then(async registration => {
        if (registration === null) return;

        const subscription = await registration.pushManager.getSubscription();
        const settings = await indexTsjrpcClientMethods.getPushSettings().catch(() => null);
        if (!isMounted) return;

        setIsSubscribed(subscription ? Bool.True : Bool.False);

        if (settings) {
          setMutedUntilState(settings.mutedUntil);
          setIsSilentState(settings.isSilent);
        }
      })
      .catch(() => {
        if (isMounted) setIsSubscribed(Bool.False);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const showPushPermissionDeniedToast = () =>
    toast(translateBase(BaseLocaleKey.SchedulePushPermissionDenied), {
      ...makeToastKOMoodConfig(),
      action: {
        label: translateBase(BaseLocaleKey.Settings),
        onClick: () => void navigate({ to: '/!other/$appName/settings', params: { appName } }),
      },
    });

  const enable = async () => {
    const isNowSubscribed = await subscribePush();

    if (!isNowSubscribed) {
      showPushPermissionDeniedToast();
      return false;
    }

    setIsSubscribed(Bool.True);

    return true;
  };

  const disable = async () => {
    const registration = await takePushRegistration();
    const subscription = await registration?.pushManager.getSubscription();

    if (!subscription) {
      setIsSubscribed(Bool.False);
      return true;
    }

    const { endpoint } = subscription;

    await subscription.unsubscribe();
    await indexTsjrpcClientMethods.unsubscribePush({ endpoint });
    setIsSubscribed(Bool.False);

    return true;
  };

  const toggle = async () => {
    try {
      return await (isSubscribed === Bool.True ? disable() : enable());
    } catch (error) {
      toast('' + error, makeToastKOMoodConfig());
      return false;
    }
  };

  const applySettings = async (nextMutedUntil: number | nil, nextIsSilent: Bool) => {
    if (isSubscribed !== Bool.True) return false;

    try {
      await indexTsjrpcClientMethods.updatePushSettings({ mutedUntil: nextMutedUntil, isSilent: nextIsSilent });
    } catch (error) {
      toast('' + error, makeToastKOMoodConfig());
      return false;
    }

    setMutedUntilState(nextMutedUntil);
    setIsSilentState(nextIsSilent);

    return true;
  };

  const setMutedUntil = (nextMutedUntil: number | nil) => applySettings(nextMutedUntil, isSilent);
  const toggleSilent = () => applySettings(mutedUntil, isSilent === Bool.True ? Bool.False : Bool.True);

  return { isSubscribed, mutedUntil, isSilent, toggle, setMutedUntil, toggleSilent };
};
