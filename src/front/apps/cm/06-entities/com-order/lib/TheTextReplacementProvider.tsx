import { ReactNode, useMemo } from 'react';
import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmComOrderTextReplacementContext } from './textReplacement';

export const TheCmComOrderTextReplacementProvider = ({
  com,
  scope,
  tail,
  children,
}: {
  com: CmCom;
  scope: CmComTextReplacementScope | 3;
  tail: CmAudioTail | nil;
  children: ReactNode;
}) => {
  const value = useMemo(() => ({ comw: com.wid, m: com.mod, rules: com.top.rp, scope, tail }), [com, scope, tail]);

  return <CmComOrderTextReplacementContext value={value}>{children}</CmComOrderTextReplacementContext>;
};
