import { useEffect, useRef, useState } from 'react';
import { DeviceId, TextTransferWindow } from 'shared/api';
import { indexTextTransferDecryptText } from './crypto';

export const useIndexTextTransferOwnText = ({
  windows,
  myDeviceId,
  key,
}: {
  windows: TextTransferWindow[];
  myDeviceId: DeviceId;
  key: CryptoKey | nil;
}) => {
  const [text, setText] = useState('');
  const typingRef = useRef(0);
  const attemptRef = useRef(0);
  const ownWindow = windows.find(window => window.deviceId === myDeviceId);
  const rawText = ownWindow?.text ?? '';
  const isEncrypted = ownWindow?.isEncrypted === true;

  useEffect(() => {
    if (typingRef.current > 0) return;

    const attempt = ++attemptRef.current;

    if (!isEncrypted) {
      setText(rawText);
      return;
    }

    if (key == null) {
      setText('');
      return;
    }

    void indexTextTransferDecryptText(rawText, key)
      .then(decryptedText => {
        if (attempt === attemptRef.current && typingRef.current === 0) setText(decryptedText);
      })
      .catch(() => {
        if (attempt === attemptRef.current && typingRef.current === 0) setText('');
      });
  }, [rawText, isEncrypted, key]);

  const updateText = (value: string) => {
    typingRef.current++;
    setText(value);
  };

  return { text, updateText, isAuthoritative: typingRef.current > 0 };
};
