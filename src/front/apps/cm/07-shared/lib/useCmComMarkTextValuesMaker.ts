import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/entities/broadcast';
import { useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import { CmAudioSrc, CmAudioTail, CmComAudioMarkPackTime, CmComTextReplacementScope } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { extractNumber, itNumSort } from 'shared/utils';
import { checkIsArray, checkIsNil, checkIsNotNil } from 'shared/utils/checkIs';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComNamespaceSlides } from 'shared/utils/cm/com/takeCmComNamespaceSlides.utils';
import { forEachObjectEntries, objectKeys, objectLength } from 'shared/utils/object.utils';
import { cmIDB } from '../state';

export const useCmComMarkTextValuesMaker = (
  com: CmCom | und,
  src: CmAudioSrc | nil,
  _textCase: TextCase | nil,
  nameSpaceiVariants?: number[],
  rpScope?: CmComTextReplacementScope | 3,
  rpTail?: CmAudioTail | nil,
  isShowInvisibleSlides?: boolean,
) => {
  const marks = cmIDB.useAudioTrackMarks(com?.wid);
  const srcMarks = com && checkIsNotNil(src) ? marks?.marks?.[src] : null;
  const markTimes = useMemo(() => objectKeys(srcMarks).map(extractNumber).sort(itNumSort), [srcMarks]);
  const nameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const slides = useMemo(
    () =>
      com
        ? takeCmComNamespaceSlides(com, nameSpaceiVariants?.[0] ?? nameSpacei, rpTail ?? null, {
            textCase: _textCase ?? TextCase.AsIs,
            scope: rpScope,
            isShowInvisibleSlides,
          })
        : [],
    [com, _textCase, nameSpacei, nameSpaceiVariants, rpScope, rpTail, isShowInvisibleSlides],
  );

  const { timeSlideDict, slideIdTimeSetDict } = useMemo(() => {
    const timeSlideDict: SPRecord<CmComAudioMarkPackTime, CmBroadcastMonolineSlide> = {};
    const slideIdTimeSetDict: SPRecord<CmBroadcastMonolineSlideOrdStrId, Set<CmComAudioMarkPackTime>> = {};

    const result = { timeSlideDict, slideIdTimeSetDict };

    if (checkIsNil(srcMarks) || !objectLength(slides)) return result;

    const idSlideDict: Record<CmBroadcastMonolineSlideOrdStrId, CmBroadcastMonolineSlide> = {};

    slides.forEach(slide => (idSlideDict[slide.id] = slide));

    forEachObjectEntries(srcMarks, (time, selector) => {
      if (!checkIsArray(selector)) return;

      const id = convertCmBroadcastMonolineSlideOrdLineId(selector);
      if (idSlideDict[id]) {
        const markTime = extractNumber(time);
        timeSlideDict[markTime] = idSlideDict[id];

        (slideIdTimeSetDict[id] ??= new Set()).add(markTime);
      }
    });

    return result;
  }, [slides, srcMarks]);

  return {
    slides,
    markTimes,
    timeSlideDict,
    slideIdTimeSetDict,
    srcMarks,
  };
};
