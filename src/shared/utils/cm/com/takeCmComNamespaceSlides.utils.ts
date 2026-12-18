import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import type { CmCom } from 'shared/const/cm/Com';
import type { CmBroadcastSlideLine } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';

export const takeCmComNamespaceLines = (com: CmCom, tail: CmAudioTail | nil, textCase: TextCase = TextCase.AsIs) => ({
  expandLines: com.makeExpandLines(textCase, { scope: CmComTextReplacementScope.TrackSlides, tail }),
  originalExpandLines: com.makeExpandLines(textCase),
});

export const takeCmComNamespaceSlides = (
  com: CmCom,
  nameSpacei: number,
  tail: CmAudioTail | nil,
  {
    isShowInvisibleSlides = true,
    textCase = TextCase.AsIs,
    lines,
  }: {
    isShowInvisibleSlides?: boolean;
    textCase?: TextCase;
    lines?: { expandLines: CmBroadcastSlideLine[]; originalExpandLines: CmBroadcastSlideLine[] };
  } = {},
) => {
  const { expandLines, originalExpandLines } = lines ?? takeCmComNamespaceLines(com, tail, textCase);

  return com.makeExpandSlides([nameSpacei, 0], isShowInvisibleSlides, textCase, expandLines, originalExpandLines);
};
