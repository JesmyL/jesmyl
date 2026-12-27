import { useEffect, useState } from 'react';
import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { takeMp3UrlErrorMessage } from '../lib/takeMp3UrlErrorMessage.utils';
import { takeMp3UrlSourceHint } from '../lib/takeMp3UrlSourceHint.utils';
import { useCmMp3SiteOrigins } from '../lib/useCmMp3SiteOrigins';
import { GoogleSearchShortcuts } from './GoogleSearchShortcuts';
import { UrlObserverForm } from './UrlObserverForm';

export const ObserveUrlResource = ({
  onSuccess,
  onGoogleSearch,
  url: externalUrl,
  onUrlChange,
}: {
  onSuccess: (val: CmMp3PageResource) => void;
  onGoogleSearch?: (() => string)[];
  url?: string;
  onUrlChange?: (value: string) => void;
}) => {
  const [innerUrl, setInnerUrl] = useState('');
  const [isDeepSearch, setIsDeepSearch] = useState(false);
  const url = externalUrl ?? innerUrl;
  const setUrl = onUrlChange ?? setInnerUrl;
  const origins = useCmMp3SiteOrigins();
  const errorMessage = takeMp3UrlErrorMessage(url, origins);
  const sourceHint = errorMessage ? '' : takeMp3UrlSourceHint(url, origins);
  const isDeepSearchVisible = sourceHint !== '';
  useEffect(() => {
    if (!isDeepSearchVisible) setIsDeepSearch(false);
  }, [isDeepSearchVisible]);

  return (
    <div>
      <UrlObserverForm
        url={url}
        setUrl={setUrl}
        errorMessage={errorMessage}
        sourceHint={sourceHint}
        isDeepSearch={isDeepSearch}
        setIsDeepSearch={setIsDeepSearch}
        isDeepSearchVisible={isDeepSearchVisible}
        onSuccess={onSuccess}
      />
      <GoogleSearchShortcuts
        origins={origins}
        onGoogleSearch={onGoogleSearch}
      />
    </div>
  );
};
