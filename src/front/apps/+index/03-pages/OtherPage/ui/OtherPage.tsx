import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { useConnectionState } from '#basis/lib/useConnectionState';
import { translateBase } from '#basis/locale';
import { appNames } from '#basis/model/App.model';
import { useAppNameContext } from '#basis/state/contexts';
import { BrutalItem } from '#shared/ui/brutal-item/BrutalItem';
import { BrutalScreen } from '#shared/ui/brutal-screen/BrutalScreen';
import { FullContent } from '#shared/ui/fullscreen-content/FullContent';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { isElectronApp } from '#shared/tsjrpc.electron/tsjrpc.electron.client';
import { ScheduleWidgetAlarm } from '#widgets/schedule/alarm/Alarm';
import { routingApps, takeKnownAppNames } from '$app/lib/configs';
import { IndexAppFace } from '$index/entities/AppFace/ui/AppFace';
import { IndexAuthorizeTelegramInlineAuthButton } from '$index/entities/Authorize/ui/IndexTelegramInlineAuthButton';
import { IndexProfileInfo } from '$index/entities/ProfileInfo/ui/ProfileInfo';
import { indexFavouriteAppsAtom, useAuth } from '$index/shared/state';
import { IndexAbout } from '$index/widgets/About/ui/IndexAbout';
import { Link } from '@tanstack/react-router';
import { Atom, atom, useAtomValue } from 'atomaric';
import React from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { itNNull } from 'shared/utils';

let isAboutOpenAtom: Atom<boolean>;

export const IndexOtherPage = () => {
  isAboutOpenAtom ??= atom(false);

  const currentAppName = useAppNameContext();
  const linkParams = { appName: currentAppName };
  const checkAccess = useCheckUserAccessRights();
  const favouriteApps = takeKnownAppNames(useAtomValue(indexFavouriteAppsAtom));

  const auth = useAuth();
  const connectionStateNode = useConnectionState();
  const appList = favouriteApps
    .concat(appNames.filter(appName => !favouriteApps.includes(appName)))
    .map(appName => {
      if (
        appName === 'index' ||
        routingApps[appName] == null ||
        auth == null ||
        (!isElectronApp && appName === 'presentations')
      )
        return null;

      return (
        <React.Fragment key={appName}>
          <IndexAppFace
            config={routingApps[appName]}
            favouriteApps={favouriteApps}
          />
          {appName === favouriteApps[favouriteApps.length - 1] && <div className="h-5" />}
        </React.Fragment>
      );
    })
    .filter(itNNull);

  return (
    <PageContainerConfigurer
      className="relative"
      withoutBackButton
      headTitle={
        routingApps[currentAppName]?.title ? (
          <span className="flex gap-2">
            <LazyIcon icon={routingApps[currentAppName].icon} />
            {routingApps[currentAppName].title()}
          </span>
        ) : (
          translateBase(BaseLocaleKey.Inoe)
        )
      }
      head={
        <div className="flex gap-2">
          {connectionStateNode}

          <div className="mx-2 pointer flex gap-2">{auth.login && <IndexProfileInfo auth={auth} />}</div>
        </div>
      }
      contentClass="flex column p-2"
      content={
        <>
          <ScheduleWidgetAlarm isForceShow={checkAccess(AccessRightRule.CmEditor)} />
          {!auth.nick && <IndexAuthorizeTelegramInlineAuthButton />}
          <Link
            to="/!other/$appName/settings"
            params={linkParams}
            className="w-full"
          >
            <BrutalItem
              iconNode={<LazyIcon icon="Settings02" />}
              title={translateBase(BaseLocaleKey.Settings)}
              idPostfix="settings"
            />
          </Link>
          <Link
            to="/!other/$appName/actions"
            params={linkParams}
            className="w-full"
          >
            <BrutalItem
              idPostfix="actions"
              iconNode={<LazyIcon icon="ComputerSettings" />}
              title={translateBase(BaseLocaleKey.Interactive)}
            />
          </Link>
          <BrutalItem
            iconNode={<LazyIcon icon="InformationCircle" />}
            title={translateBase(BaseLocaleKey.AboutApplication)}
            onClick={isAboutOpenAtom.do.toggle}
          />

          {!appList.length || (
            <BrutalScreen>
              <div className="title">{translateBase(BaseLocaleKey.OtherPrograms)}</div>
              {appList}
            </BrutalScreen>
          )}

          <FullContent
            closable
            openAtom={isAboutOpenAtom}
          >
            <IndexAbout />
          </FullContent>
        </>
      }
    />
  );
};
