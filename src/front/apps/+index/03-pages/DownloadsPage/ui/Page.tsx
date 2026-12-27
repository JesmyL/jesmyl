import { useIndexValuesQuery } from '#basis/api/useIndexValuesQuery';
import { translateBase } from '#basis/locale';
import { Skeleton } from '#shared/components';
import { BrutalItem } from '#shared/ui/brutal-item/BrutalItem';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { LazyIcon } from '#shared/ui/the-icon/LazyIcon';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';

export function IndexDownloadsPage() {
  const desktopDownUrlBase = `https://${window.location.host}/down/JESMYL_PRO.`;
  const valuesQuery = useIndexValuesQuery();

  return (
    <PageContainerConfigurer
      className=""
      headTitle={translateBase(BaseLocaleKey.Downloads)}
      content={
        <div className="h-full w-full">
          {valuesQuery.isLoading ? (
            <Skeleton className="w-[70cqw] h-[70px] m-auto" />
          ) : (
            <>
              <a
                href={valuesQuery.data?.desktopWindowsDownLink || `${desktopDownUrlBase}exe`}
                download=""
              >
                <BrutalItem
                  iconNode={<LazyIcon icon="WindowsOld" />}
                  title={translateBase(BaseLocaleKey.OneForTwo, { o: 'JesmyL', t: 'Window' })}
                />
              </a>
              <a
                href={valuesQuery.data?.desktopLinuxDownLink || `${desktopDownUrlBase}AppImage`}
                download=""
              >
                <BrutalItem
                  iconNode={<LazyIcon icon="CloudDownload" />}
                  title={translateBase(BaseLocaleKey.OneForTwo, { o: 'JesmyL', t: 'Linux' })}
                />
              </a>
            </>
          )}
        </div>
      }
    />
  );
}
