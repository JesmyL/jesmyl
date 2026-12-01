import { translateBase } from '#basis/locale';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { textTransferFileReadyEvent } from '$index/shared/tsjrpc';
import { useEffect, useRef } from 'react';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';
import { indexTextTransferDownloadFile } from './download';

export const useIndexTextTransferFileDownload = (key: CryptoKey | nil) => {
  const keyRef = useRef(key);

  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  useEffect(
    () =>
      textTransferFileReadyEvent.listen(({ name, data, isEncrypted }) => {
        void indexTextTransferDownloadFile({ name, data, isEncrypted, key: keyRef.current }).then(isDownloaded => {
          if (isDownloaded === false) {
            toast(translateBase(BaseLocaleKey.TextTransferKeyMismatch), makeToastKOMoodConfig());
          }
        });
      }),
    [],
  );
};
