import { CmMp3PageResource } from 'shared/model/cm/mp3.model';
import { UrlObserverDeepSearch } from './UrlObserverDeepSearch';
import { UrlObserverInput } from './UrlObserverInput';
import { UrlObserverStatus } from './UrlObserverStatus';

export const UrlObserverForm = ({
  url,
  setUrl,
  errorMessage,
  sourceHint,
  isDeepSearch,
  setIsDeepSearch,
  isDeepSearchVisible,
  onSuccess,
}: {
  url: string;
  setUrl: (value: string) => void;
  errorMessage: string;
  sourceHint: string;
  isDeepSearch: boolean;
  setIsDeepSearch: (value: boolean) => void;
  isDeepSearchVisible: boolean;
  onSuccess: (val: CmMp3PageResource) => void;
}) => {
  return (
    <>
      <UrlObserverInput
        url={url}
        setUrl={setUrl}
        errorMessage={errorMessage}
        isDeepSearch={isDeepSearch}
        onSuccess={onSuccess}
      />
      <UrlObserverDeepSearch
        isDeepSearch={isDeepSearch}
        setIsDeepSearch={setIsDeepSearch}
        isDeepSearchVisible={isDeepSearchVisible}
      />
      <UrlObserverStatus
        errorMessage={errorMessage}
        sourceHint={sourceHint}
      />
    </>
  );
};
