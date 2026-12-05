import { CmAudioTail, CmComTextReplacementRule, CmComWid } from 'shared/api';
import { useEffect, useMemo, useRef, useState } from 'react';
import { takeCmEditorComTabBroadcastSelectableTails } from './takeBroadcastSelectableTails.utils';

export const useCmEditorComTabBroadcastTail = (
  comw: CmComWid,
  tails: CmAudioTail[],
  rules: CmComTextReplacementRule[],
) => {
  const selectableTails = useMemo(() => takeCmEditorComTabBroadcastSelectableTails(tails, rules), [tails, rules]);
  const [tail, setTail] = useState<CmAudioTail | nil>(selectableTails[0]);
  const prevComwRef = useRef(comw);

  useEffect(() => {
    const isComChanged = prevComwRef.current !== comw;
    prevComwRef.current = comw;

    setTail(prev => (!isComChanged && prev && selectableTails.includes(prev) ? prev : selectableTails[0]));
  }, [comw, selectableTails]);

  return [tail, setTail, selectableTails] as const;
};
