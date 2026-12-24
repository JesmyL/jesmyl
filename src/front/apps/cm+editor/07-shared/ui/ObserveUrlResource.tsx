import { useState } from 'react';
import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { takeMp3UrlErrorMessage } from '../lib/takeMp3UrlErrorMessage.utils';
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
  const url = externalUrl ?? innerUrl;
  const setUrl = onUrlChange ?? setInnerUrl;
  const origins = useCmMp3SiteOrigins();
  const errorMessage = takeMp3UrlErrorMessage(url, origins);

  return (
    <div>
      <UrlObserverForm
        url={url}
        setUrl={setUrl}
        errorMessage={errorMessage}
        onSuccess={onSuccess}
      />
      <GoogleSearchShortcuts
        origins={origins}
        onGoogleSearch={onGoogleSearch}
      />
    </div>
  );
};
