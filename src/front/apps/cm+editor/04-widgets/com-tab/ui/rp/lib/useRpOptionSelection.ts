import { useAtom } from 'atomaric';
import { CmComRpOptionStatus } from 'shared/api/tsjrpc/cm/edit-com.rp.model';
import { useEffect, useMemo } from 'react';
import { cmEditorComTabRpOptionAtom } from '../state/atoms';
import { isCmEditorComTabRpOptionValid, takeCmEditorComTabRpAutoOption } from './option.utils';

export const useCmEditorComTabRpOptionSelection = (statuses: CmComRpOptionStatus[]) => {
  const [option, setOption] = useAtom(cmEditorComTabRpOptionAtom);
  const autoOption = useMemo(() => takeCmEditorComTabRpAutoOption(statuses), [statuses]);

  useEffect(() => {
    if (!statuses.length) return;
    setOption(prev => (prev && isCmEditorComTabRpOptionValid(prev, statuses) ? prev : autoOption));
  }, [statuses, autoOption]);

  return [option && isCmEditorComTabRpOptionValid(option, statuses) ? option : autoOption, setOption] as const;
};
