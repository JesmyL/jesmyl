import { translateBase } from '#basis/locale';
import { TheButton } from '#shared/ui/TheButton';
import { TextTransferFile } from 'shared/api';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { formatBytes } from 'shared/utils';
import { IndexTextTransferKeyMismatchOverlay } from './TextTransferKeyMismatchOverlay';
import { IndexTextTransferLockIcon } from './TextTransferLockIcon';

export const IndexTextTransferFileRow = ({
  file,
  decryptedName,
  isKeyMissing,
  isDownloadBusy,
  isDownloading,
  progress,
  onDownload,
}: {
  file: TextTransferFile;
  decryptedName: string | false | undefined;
  isKeyMissing: boolean;
  isDownloadBusy: boolean;
  isDownloading: boolean;
  progress: number;
  onDownload: () => void;
}) => {
  const isMismatch = file.isEncrypted && (isKeyMissing || decryptedName === false);
  const isDecryptionPending = file.isEncrypted && decryptedName === undefined;
  const name = file.isEncrypted ? (typeof decryptedName === 'string' ? decryptedName : '') : file.name;
  const isDownloadDisabled = isMismatch || isDownloadBusy || isDecryptionPending;

  return (
    <div className="relative flex custom-align-items min-w-0 flex-col gap-1 rounded bg-x2/40 px-2 py-1">
      <div className="flex min-w-0 items-center gap-2">
        <IndexTextTransferLockIcon isEncrypted={file.isEncrypted} />
        <span className="min-w-0 flex-1 truncate text-xs">
          {name} <span className="opacity-60">· {formatBytes(file.size)}</span>
        </span>
        <TheButton
          className="shrink-0 px-3 py-0 text-[.75em]"
          disabled={isDownloadDisabled}
          onClick={isDownloadDisabled ? undefined : onDownload}
        >
          {translateBase(BaseLocaleKey.Download)}
        </TheButton>
      </div>
      {isDownloading && (
        <div className="h-0.5 overflow-hidden rounded bg-x3">
          <div
            className="h-full bg-x7"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
      {isMismatch && <IndexTextTransferKeyMismatchOverlay />}
    </div>
  );
};
