import { CmAudioTail, CmComTextReplacementRule, CmComTextReplacementScope } from 'shared/api';
import type { CmCom } from 'shared/const/cm/Com';
import type { CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';

export const takeCmComNamespaceLines = (
  com: CmCom,
  tail: CmAudioTail | nil,
  textCase: TextCase = TextCase.AsIs,
  scope: CmComTextReplacementScope | 3 = CmComTextReplacementScope.TrackSlides,
  extraRules?: CmComTextReplacementRule[] | nil,
) => ({
  expandLines: com.makeExpandLines(textCase, { scope, tail, extraRules }),
  originalExpandLines: com.makeExpandLines(textCase),
});

export const takeCmComNamespaceSlides = (
  com: CmCom,
  nameSpacei: number,
  tail: CmAudioTail | nil,
  {
    isShowInvisibleSlides = true,
    textCase = TextCase.AsIs,
    scope = CmComTextReplacementScope.TrackSlides,
    extraRules,
    lines,
  }: {
    isShowInvisibleSlides?: boolean;
    textCase?: TextCase;
    scope?: CmComTextReplacementScope | 3;
    extraRules?: CmComTextReplacementRule[] | nil;
    lines?: { expandLines: CmBroadcastSlideLine[]; originalExpandLines: CmBroadcastSlideLine[] };
  } = {},
) => {
  const { expandLines, originalExpandLines } = lines ?? takeCmComNamespaceLines(com, tail, textCase, scope, extraRules);

  return com.makeExpandSlides([nameSpacei, 0], isShowInvisibleSlides, textCase, expandLines, originalExpandLines);
};
