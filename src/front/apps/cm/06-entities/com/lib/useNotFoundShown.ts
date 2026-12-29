import { hookEffectPipe, setTimeoutPipe } from '#shared/lib/hookEffectPipe';
import { useEffect, useState } from 'react';
import { CmComWid } from 'shared/api';

export const useCmComNotFoundShown = (comw: CmComWid | nil) => {
  const [shownComw, setShownComw] = useState<CmComWid | nil>(null);

  useEffect(() => {
    return hookEffectPipe()
      .pipe(setTimeoutPipe(() => setShownComw(comw), 400))
      .effect();
  }, [comw]);

  return shownComw != null && shownComw === comw;
};
