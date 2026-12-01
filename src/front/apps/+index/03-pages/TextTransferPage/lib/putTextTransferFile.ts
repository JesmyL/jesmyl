import { translateBase } from '#basis/locale';
import { convertFileToBase64, takeBase64FromDataUrl } from '#shared/lib/convertFileToBase64';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { textTransferTsjrpcClient } from '$index/shared/tsjrpc';
import { BaseLocaleKey } from 'shared/model/+locale/_BaseLocaleKey';
import { toast } from 'sonner';
import { indexTextTransferSecretKeyAtom } from '../model/model';
import {
  indexTextTransferBase64ToBytes,
  indexTextTransferDeriveKey,
  indexTextTransferEncryptionOverhead,
  indexTextTransferEncryptBytes,
  indexTextTransferEncryptText,
} from './crypto';

export const indexTextTransferPutFile = async (file: File, maxTransferFileSize: number) => {
  const secretKey = indexTextTransferSecretKeyAtom.get();
  const maxBytes = maxTransferFileSize * 1024 * 1024;

  if (file.size + (secretKey ? indexTextTransferEncryptionOverhead : 0) > maxBytes) {
    toast(translateBase(BaseLocaleKey.TextTransferFileTooLarge, { s: maxTransferFileSize }), makeToastKOMoodConfig());
    return;
  }

  try {
    const data = takeBase64FromDataUrl(await convertFileToBase64(file));

    if (secretKey) {
      const key = await indexTextTransferDeriveKey(secretKey);
      const [name, encryptedData] = await Promise.all([
        indexTextTransferEncryptText(file.name, key),
        indexTextTransferEncryptBytes(indexTextTransferBase64ToBytes(data), key),
      ]);

      await textTransferTsjrpcClient.putFile({ name, type: file.type, data: encryptedData, isEncrypted: true });
      return;
    }

    await textTransferTsjrpcClient.putFile({ name: file.name, type: file.type, data, isEncrypted: false });
  } catch (error) {
    toast('' + error, makeToastKOMoodConfig());
  }
};
