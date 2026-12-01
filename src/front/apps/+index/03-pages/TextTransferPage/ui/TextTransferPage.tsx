import { translateBase } from '#basis/locale';
import { PageContainerConfigurer } from '#shared/ui/phase-container/PageContainerConfigurer';
import { indexDeviceIdAtom, textTransferFilesAtom, textTransferWindowsAtom } from '$index/shared/state';
import { useAtomValue } from 'atomaric';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { useIndexTextTransferDecryption } from '../lib/useTextTransferDecryption';
import { useIndexTextTransferFileDownload } from '../lib/useTextTransferFileDownload';
import { useIndexTextTransferKey } from '../lib/useTextTransferKey';
import { useIndexTextTransferOwnText } from '../lib/useTextTransferOwnText';
import { useIndexTextTransferRoomJoin } from '../lib/useTextTransferRoomJoin';
import { useIndexTextTransferTextSender } from '../lib/useTextTransferTextSender';
import { indexTextTransferSecretKeyAtom } from '../model/model';
import { IndexTextTransferContent } from './TextTransferContent';
import { IndexTextTransferHead } from './TextTransferHead';

export function IndexTextTransferPage() {
  useIndexTextTransferRoomJoin();

  const windows = useAtomValue(textTransferWindowsAtom);
  const files = useAtomValue(textTransferFilesAtom);
  const myDeviceId = useAtomValue(indexDeviceIdAtom);
  const secretKey = useAtomValue(indexTextTransferSecretKeyAtom);
  const key = useIndexTextTransferKey(secretKey);

  useIndexTextTransferFileDownload(key);

  const { text: ownText, updateText, isAuthoritative } = useIndexTextTransferOwnText({ windows, myDeviceId, key });
  const sendText = useIndexTextTransferTextSender({ ownText, isOwnTextAuthoritative: isAuthoritative });
  const { texts, fileNames } = useIndexTextTransferDecryption(windows, files, myDeviceId, key);

  const putMyText = (text: string) => {
    updateText(text);
    sendText(text);
  };

  return (
    <PageContainerConfigurer
      className=""
      headTitle={translateBase(BaseLocaleKey.TextTransfer)}
      head={<IndexTextTransferHead />}
      content={
        <IndexTextTransferContent
          windows={windows}
          files={files}
          myDeviceId={myDeviceId}
          ownText={ownText}
          onOwnTextChange={putMyText}
          texts={texts}
          fileNames={fileNames}
        />
      }
    />
  );
}
