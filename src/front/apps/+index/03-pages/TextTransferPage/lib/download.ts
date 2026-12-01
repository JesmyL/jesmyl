import { indexTextTransferBase64ToBytes, indexTextTransferDecryptBytes, indexTextTransferDecryptText } from './crypto';

const openBytes = (name: string, bytes: Uint8Array) => {
  // Временную ссылку освобождаем отложенно: синхронный revoke обрывает скачивание в Safari и Firefox.
  const url = URL.createObjectURL(new Blob([bytes]));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url));
};

export const indexTextTransferDownloadFile = async ({
  name,
  data,
  isEncrypted,
  key,
}: {
  name: string;
  data: string;
  isEncrypted: boolean;
  key: CryptoKey | nil;
}) => {
  let fileName = name;
  let bytes: Uint8Array<ArrayBuffer>;

  if (isEncrypted) {
    if (key == null) return false;

    try {
      fileName = await indexTextTransferDecryptText(name, key);
      bytes = await indexTextTransferDecryptBytes(data, key);
    } catch {
      return false;
    }
  } else {
    try {
      bytes = indexTextTransferBase64ToBytes(data);
    } catch {
      return;
    }
  }

  openBytes(fileName, bytes);

  return true;
};
