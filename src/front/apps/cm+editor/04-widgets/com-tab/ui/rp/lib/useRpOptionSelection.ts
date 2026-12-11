import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { useEffect, useMemo, useState } from 'react';
import { CmEditorComTabRpOption } from './option.model';
import { isCmEditorComTabRpOptionValid, takeCmEditorComTabRpAutoOption } from './option.utils';

export const useCmEditorComTabRpOptionSelection = (statuses: CmComRpOptionStatus[]) => {
  const [option, setOption] = useState<CmEditorComTabRpOption | nil>(null);
  const autoOption = useMemo(() => takeCmEditorComTabRpAutoOption(statuses), [statuses]);

  useEffect(() => {
    setOption(prev => (prev && isCmEditorComTabRpOptionValid(prev, statuses) ? prev : autoOption));
  }, [statuses, autoOption]);

  return [option && isCmEditorComTabRpOptionValid(option, statuses) ? option : autoOption, setOption] as const;
};
