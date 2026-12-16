import { AccessRightRule } from 'shared/model/index/access-right-rule.enum';
import { useCheckUserAccessRights } from '#basis/lib/useCheckUserAccessRights';
import { translateBase, translateEditorBase, translateTop } from '#basis/locale';
import { useAppNameContext } from '#basis/state/contexts';
import { parseScannedRemoteControlScreen } from '#features/broadcast/remote/control-link';
import { LinkAppActionFabric } from '#shared/lib/link-app-actions';
import { BrutalItem } from '#shared/ui/brutal-item/BrutalItem';
import IconConfigurator from '#shared/ui/configurators/Icon';
import { makeToastOKMoodConfig } from '#shared/ui/modal';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { QrReader } from '#shared/ui/qr-code/QrReader';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { Link, useNavigate } from '@tanstack/react-router';
import { Atom, atom } from 'atomaric';
import { hostConfig } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { EditorLocaleKey } from 'shared/model/+locale/_EditorLocaleKey';
import { TopKey } from 'shared/model/+locale/_TopLocaleKey';
import { checkIsStartsWith } from 'shared/utils/checkIs';
import { toast } from 'sonner';

let isOpenAtom: Atom<boolean>;

export function IndexActionsPage() {
  isOpenAtom ??= atom(false);

  const onHrefData = LinkAppActionFabric.useOnHrefData();
  const navigate = useNavigate();
  const appName = useAppNameContext();
  const checkAccess = useCheckUserAccessRights();

  return (
    <PageContainerConfigurer
      className=""
      headTitle={translateBase(BaseLocaleKey.Interactive)}
      contentClass="flex column p-2"
      content={
        <>
          <BrutalItem
            iconNode={<LazyIcon icon="QrCode01" />}
            title={translateBase(BaseLocaleKey.ReadQR)}
            onClick={isOpenAtom.do.toggle}
          />
          <Link
            to="/!other/$appName/actions/files"
            params={{ appName }}
            className="w-full"
          >
            <BrutalItem
              iconNode={<LazyIcon icon="File02" />}
              title={translateBase(BaseLocaleKey.MyFiles)}
              idPostfix="files"
            />
          </Link>
          <Link
            to="/!other/$appName/actions/down"
            params={{ appName }}
            className="w-full"
          >
            <BrutalItem
              iconNode={<LazyIcon icon="CloudDownload" />}
              title={translateBase(BaseLocaleKey.Downloads)}
              idPostfix="down"
            />
          </Link>
          <Link
            to="/!other/$appName/actions/transfer"
            params={{ appName }}
            className="w-full"
          >
            <BrutalItem
              iconNode={<LazyIcon icon="ArrowDataTransferHorizontal" />}
              title={translateBase(BaseLocaleKey.TextTransfer)}
              idPostfix="text-transfer"
            />
          </Link>

          {!checkAccess(AccessRightRule.DashVisitsDashboard) || (
            <Link
              to="/!other/$appName/actions/dash"
              params={{ appName }}
              className="w-full"
            >
              <BrutalItem
                iconNode={<LazyIcon icon="DashboardSpeed01" />}
                title={translateEditorBase(EditorLocaleKey.VisitsDashboard)}
                idPostfix="visits-dashboard"
              />
            </Link>
          )}

          {!checkAccess(AccessRightRule.GeneralAll) || (
            <Link
              to="/!other/$appName/actions/users"
              params={{ appName }}
              className="w-full"
            >
              <BrutalItem
                iconNode={<LazyIcon icon="UserGroup" />}
                title={translateBase(BaseLocaleKey.Users)}
                idPostfix="access-rights"
              />
            </Link>
          )}

          {!checkAccess(AccessRightRule.GeneralAll) || (
            <Link
              to="/!other/$appName/actions/ssh"
              params={{ appName }}
              className="w-full"
            >
              <BrutalItem
                iconNode={<LazyIcon icon="ComputerTerminal01" />}
                title={translateTop(TopKey.SshConnection)}
                idPostfix="ssh"
              />
            </Link>
          )}

          <IconConfigurator
            key="pick-icon"
            className="w-full"
            icon="SearchVisual"
            header={translateBase(BaseLocaleKey.ConfigPickIcon)}
            onSend={async icon => {
              toast(
                <span className="flex items-center gap-2">
                  <LazyIcon icon={icon} />
                  {icon}
                </span>,
                {
                  ...makeToastOKMoodConfig(),
                  action: {
                    label: translateBase(BaseLocaleKey.Copy),
                    onClick: () => {
                      navigator.clipboard.writeText(icon);
                      toast(translateBase(BaseLocaleKey.ConfigTextCopied), makeToastOKMoodConfig());
                    },
                  },
                },
              );
            }}
            trigger={
              <BrutalItem
                iconNode={<LazyIcon icon="SearchVisual" />}
                title={translateBase(BaseLocaleKey.ConfigPickIcon)}
              />
            }
          />

          <QrReader
            openAtom={isOpenAtom}
            onReadData={value => {
              const scanned = parseScannedRemoteControlScreen(value);

              if (scanned != null) {
                isOpenAtom.set(false);

                if (new URL(scanned.screenUrl).origin !== location.origin) {
                  location.assign(scanned.screenUrl);
                  return;
                }

                navigate({ to: '/remote/cm' });
                return;
              }

              if (checkIsStartsWith(value, hostConfig.url)) {
                onHrefData(value);
                isOpenAtom.set(false);
              }
            }}
          />
        </>
      }
    />
  );
}
