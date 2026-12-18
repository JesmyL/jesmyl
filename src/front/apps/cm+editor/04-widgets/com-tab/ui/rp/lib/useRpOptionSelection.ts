import { CmAudioTail } from 'shared/api';
import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { useEffect, useMemo, useState } from 'react';
import { CmEditorComTabRpOption } from './option.model';
import { isCmEditorComTabRpOptionValid, takeCmEditorComTabRpAutoOption } from './option.utils';

export const useCmEditorComTabRpOptionSelection = (
  statuses: CmComRpOptionStatus[],
  tailSync?: {
    tail: CmAudioTail | nil;
    setTail: (tail: CmAudioTail | nil) => void;
  },
) => {
  const [option, setOption] = useState<CmEditorComTabRpOption | nil>(null);
  const autoOption = useMemo(() => takeCmEditorComTabRpAutoOption(statuses), [statuses]);

  useEffect(() => {
    if (tailSync) return;
    setOption(prev => (prev && isCmEditorComTabRpOptionValid(prev, statuses) ? prev : autoOption));
  }, [statuses, autoOption, tailSync]);

  if (tailSync) {
    return [
      { tail: tailSync.tail },
      (nextOption: CmEditorComTabRpOption) => tailSync.setTail(nextOption.tail ?? null),
    ] as const;
  }

  return [option && isCmEditorComTabRpOptionValid(option, statuses) ? option : autoOption, setOption] as const;
};
