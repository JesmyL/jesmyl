import { setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { useEffect, useRef, useState } from 'react';
import { DeviceId, TextTransferFile, TextTransferWindow } from 'shared/api';
import { indexTextTransferDecryptText } from './crypto';

type DecryptedValue = string | false;

const failList = <Item extends { deviceId: DeviceId }>(list: Item[]) =>
  new Map<DeviceId, DecryptedValue>(list.map(item => [item.deviceId, false]));

export const useIndexTextTransferDecryption = (
  windows: TextTransferWindow[],
  files: TextTransferFile[],
  myDeviceId: DeviceId,
  key: CryptoKey | nil,
) => {
  const [texts, setTexts] = useState(() => new Map<DeviceId, DecryptedValue>());
  const [fileNames, setFileNames] = useState(() => new Map<DeviceId, DecryptedValue>());
  const attemptRef = useRef(0);
  const lastKeyRef = useRef<CryptoKey | nil>(null);

  useEffect(() => {
    const attempt = ++attemptRef.current;

    if (key !== lastKeyRef.current) {
      lastKeyRef.current = key;
      setTexts(new Map());
      setFileNames(new Map());
    }

    const encryptedWindows = windows.filter(window => window.isEncrypted && window.deviceId !== myDeviceId);
    const encryptedFiles = files.filter(file => file.isEncrypted && file.deviceId !== myDeviceId);

    if (key == null) {
      setTexts(failList(encryptedWindows));
      setFileNames(failList(encryptedFiles));
      return;
    }

    if (encryptedWindows.length === 0 && encryptedFiles.length === 0) {
      setTexts(new Map());
      setFileNames(new Map());
      return;
    }

    const pipe = setTimeoutPipe(() => {
      void Promise.all([
        Promise.all(
          encryptedWindows.map(async window => {
            const text: DecryptedValue = await indexTextTransferDecryptText(window.text, key).catch(() => false);

            return [window.deviceId, text] as const;
          }),
        ),
        Promise.all(
          encryptedFiles.map(async file => {
            const name: DecryptedValue = await indexTextTransferDecryptText(file.name, key).catch(() => false);

            return [file.deviceId, name] as const;
          }),
        ),
      ]).then(([textEntries, fileEntries]) => {
        if (attempt !== attemptRef.current) return;

        setTexts(new Map(textEntries));
        setFileNames(new Map(fileEntries));
      });
    }, 300);

    return () => pipe.reset();
  }, [windows, files, myDeviceId, key]);

  return { texts, fileNames };
};
