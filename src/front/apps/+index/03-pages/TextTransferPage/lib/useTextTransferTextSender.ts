import { setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { makeToastKOMoodConfig } from '#shared/ui/modal';
import { textTransferTsjrpcClient } from '$index/shared/tsjrpc';
import { useAtomValue } from 'atomaric';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { indexTextTransferSecretKeyAtom } from '../model/model';
import { indexTextTransferDeriveKey, indexTextTransferEncryptText } from './crypto';

export const useIndexTextTransferTextSender = ({
  ownText,
  isOwnTextAuthoritative,
}: {
  ownText: string;
  isOwnTextAuthoritative: boolean;
}) => {
  const secretKey = useAtomValue(indexTextTransferSecretKeyAtom);
  const pipeRef = useRef<ReturnType<typeof setTimeoutPipe> | nil>(null);
  const textRef = useRef('');
  const ownTextRef = useRef(ownText);
  const isAuthoritativeRef = useRef(isOwnTextAuthoritative);
  const previousKeyRef = useRef(secretKey);
  const attemptRef = useRef(0);

  ownTextRef.current = ownText;
  isAuthoritativeRef.current = isOwnTextAuthoritative;

  useEffect(() => () => pipeRef.current?.reset(), []);

  const send = (text: string) => {
    textRef.current = text;
    pipeRef.current?.reset();
    const attempt = ++attemptRef.current;

    pipeRef.current = setTimeoutPipe(() => {
      const keyText = indexTextTransferSecretKeyAtom.get();
      const textToSend = textRef.current;

      void (async () => {
        try {
          const key = keyText ? await indexTextTransferDeriveKey(keyText) : null;
          const payload = key
            ? { text: await indexTextTransferEncryptText(textToSend, key), isEncrypted: true }
            : { text: textToSend, isEncrypted: false };

          if (attempt === attemptRef.current) await textTransferTsjrpcClient.putText(payload);
        } catch (error) {
          toast('' + error, makeToastKOMoodConfig());
        }
      })();
    }, 500);
  };

  useEffect(() => {
    if (previousKeyRef.current === secretKey) return;
    previousKeyRef.current = secretKey;

    // Смена ключа отменяет ещё не отправленный текст со старым ключом.
    attemptRef.current++;
    pipeRef.current?.reset();

    // Пустой текст без правок пользователя не переотправляем: иначе можно затереть нерасшифрованный текст на сервере.
    if (!ownTextRef.current && !isAuthoritativeRef.current) return;

    send(ownTextRef.current);
  }, [secretKey]);

  return send;
};
