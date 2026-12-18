import { CmAudioTail, CmComTextReplacementScope } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { TextCase } from 'shared/model/common';
import { makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';
import { takeCmComNamespaceSlides } from 'shared/utils/cm/com/takeCmComNamespaceSlides.utils';
import { applyCmComTextReplacements, takeCmComSimpleRulesNotTrackApplied } from 'shared/utils/cm/com/textReplacement';

export const takeCmBroadcastSlides = (
  com: CmCom,
  nameSpacei: number,
  tail: CmAudioTail | nil,
  textCase?: TextCase | nil,
) => {
  const slides = takeCmComNamespaceSlides(com, nameSpacei, tail, {
    isShowInvisibleSlides: false,
    textCase: textCase ?? TextCase.AsIs,
  });
  const rules = com.top.rp;

  if (!rules?.length) return slides;

  const simpleRules = takeCmComSimpleRulesNotTrackApplied(rules, tail);
  if (!simpleRules.length) return slides;

  return slides.map(slide => {
    if (slide.ord.isChBlock()) return slide;

    const text = applyCmComTextReplacements(slide.text, simpleRules, {
      comw: com.wid,
      m: com.mod,
      scope: CmComTextReplacementScope.SimpleText,
      tail: null,
      ordw: slide.ord.wid,
    });

    return text === slide.text ? slide : { ...slide, text, minText: makeSymbolFreeUpperCaseSlavicText(text) };
  });
};
