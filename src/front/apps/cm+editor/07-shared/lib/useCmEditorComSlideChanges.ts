import { useEffect, useState } from 'react';
import { CmComSlideChanges, CmComWid } from 'shared/api';
import { normalizeCmComSlideChanges } from 'shared/utils/cm/com/normalizeCmComSlideChanges.utils';
import { cmEditComClientTsjrpcMethods } from './cm-editor.tsjrpc.methods';

export const useCmEditorComSlideChanges = (comw: CmComWid, mod: number, isCanRead: boolean) => {
  const [slideChanges, setSlideChanges] = useState<CmComSlideChanges | nil>(null);

  useEffect(() => {
    if (!isCanRead) {
      setSlideChanges(null);
      return;
    }

    let isActual = true;
    setSlideChanges(null);

    cmEditComClientTsjrpcMethods.takeComSlideChanges({ comw }).then(
      raw => {
        if (isActual) setSlideChanges(normalizeCmComSlideChanges(raw));
      },
      () => {
        if (isActual) setSlideChanges(null);
      },
    );

    return () => {
      isActual = false;
    };
  }, [comw, mod, isCanRead]);

  return slideChanges;
};
