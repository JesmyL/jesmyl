import { createContext, use, useMemo } from 'react';
import { CmComTextReplacementScope } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrderTextReplacementRenderValue } from './textReplacement.model';

export const CmComOrderTextReplacementContext = createContext<CmComOrderTextReplacementRenderValue | nil>(null);

export const useCmComOrderTextReplacement = () => use(CmComOrderTextReplacementContext);

export const takeCmComOrderTextReplacementOrDefault = (com: CmCom): CmComOrderTextReplacementRenderValue | nil =>
  com.top.rp?.length
    ? {
        comw: com.wid,
        m: com.mod,
        rules: com.top.rp,
        scope: CmComTextReplacementScope.SimpleText,
        tail: null,
      }
    : null;

export const useCmComOrderTextReplacementOrDefault = (com: CmCom) => {
  const rp = useCmComOrderTextReplacement();

  return useMemo(() => rp ?? takeCmComOrderTextReplacementOrDefault(com), [com, rp]);
};
