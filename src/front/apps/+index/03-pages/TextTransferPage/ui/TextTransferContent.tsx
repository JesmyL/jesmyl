import { textTransferDownloadAtom } from '$index/shared/state';
import { startTextTransferFileDownload } from '$index/shared/tsjrpc';
import { useAtomValue } from 'atomaric';
import { DeviceId, TextTransferFile, TextTransferWindow } from 'shared/api';
import { indexTextTransferSecretKeyAtom } from '../model/model';
import { IndexTextTransferDeviceDetailsModal } from './TextTransferDeviceDetailsModal';
import { IndexTextTransferFileRow } from './TextTransferFileRow';
import { IndexTextTransferUploadButton } from './TextTransferUploadButton';
import { IndexTextTransferWindowCard } from './TextTransferWindowCard';
export const IndexTextTransferContent = ({
  windows,
  files,
  myDeviceId,
  ownText,
  onOwnTextChange,
  texts,
  fileNames,
}: {
  windows: TextTransferWindow[];
  files: TextTransferFile[];
  myDeviceId: DeviceId;
  ownText: string;
  onOwnTextChange: (text: string) => void;
  texts: Map<DeviceId, string | false>;
  fileNames: Map<DeviceId, string | false>;
}) => {
  const download = useAtomValue(textTransferDownloadAtom);
  const isEncryptionOn = useAtomValue(indexTextTransferSecretKeyAtom).length > 0;
  const receivedFiles = files.filter(file => file.deviceId !== myDeviceId);

  return (
    <>
      <div className="flex custom-align-items flex-col gap-2 pb-2">
        <IndexTextTransferUploadButton />
        {receivedFiles.length === 0 || (
          <div className="flex custom-align-items flex-col gap-1">
            {receivedFiles.map(file => {
              const downloading = download?.deviceId === file.deviceId ? download : null;
              const progress =
                downloading == null || downloading.count === 0 ? 0 : downloading.loaded / downloading.count;

              return (
                <IndexTextTransferFileRow
                  key={file.deviceId}
                  file={file}
                  decryptedName={fileNames.get(file.deviceId)}
                  isKeyMissing={!isEncryptionOn}
                  isDownloadBusy={download != null}
                  isDownloading={downloading != null}
                  progress={progress}
                  onDownload={() => startTextTransferFileDownload(file)}
                />
              );
            })}
          </div>
        )}
      </div>
      <div className="flex custom-align-items h-full flex-col gap-2">
        {windows
          .toSorted((left, right) => left.deviceId.localeCompare(right.deviceId))
          .map(window => {
            const isMine = window.deviceId === myDeviceId;

            return (
              <IndexTextTransferWindowCard
                key={window.deviceId}
                window={window}
                isMine={isMine}
                isEncryptionOn={isEncryptionOn}
                isKeyMissing={!isEncryptionOn}
                ownText={ownText}
                decryptedText={texts.get(window.deviceId)}
                onOwnTextChange={onOwnTextChange}
              />
            );
          })}
      </div>
      <IndexTextTransferDeviceDetailsModal />
    </>
  );
};
