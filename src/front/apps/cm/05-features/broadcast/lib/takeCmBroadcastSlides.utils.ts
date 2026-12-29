import { CmAudioTail } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { TextCase } from 'shared/model/common';
import { takeCmComNamespaceSlides } from 'shared/utils/cm/com/takeCmComNamespaceSlides.utils';
import { takeCmComSimpleRulesNotTrackApplied } from 'shared/utils/cm/com/textReplacement';

export const takeCmBroadcastSlides = (
  com: CmCom,
  nameSpacei: number,
  tail: CmAudioTail | nil,
  textCase?: TextCase | nil,
) => {
  const rules = com.top.rp;

  return takeCmComNamespaceSlides(com, nameSpacei, tail, {
    isShowInvisibleSlides: false,
    textCase: textCase ?? TextCase.AsIs,
    extraRules: rules?.length ? takeCmComSimpleRulesNotTrackApplied(rules, tail) : undefined,
  });
};
