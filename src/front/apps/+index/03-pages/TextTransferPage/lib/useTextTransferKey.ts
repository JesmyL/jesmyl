import { setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { useEffect, useRef, useState } from 'react';
import { indexTextTransferDeriveKey } from './crypto';

export const useIndexTextTransferKey = (secretKey: string) => {
  const [key, setKey] = useState<CryptoKey | nil>(null);
  const attemptRef = useRef(0);

  useEffect(() => {
    const attempt = ++attemptRef.current;
    if (!secretKey) {
      setKey(null);
      return;
    }

    const pipe = setTimeoutPipe(() => {
      void indexTextTransferDeriveKey(secretKey).then(derivedKey => {
        if (attempt === attemptRef.current) setKey(derivedKey);
      });
    }, 400);

    return () => pipe.reset();
  }, [secretKey]);

  return key;
};
