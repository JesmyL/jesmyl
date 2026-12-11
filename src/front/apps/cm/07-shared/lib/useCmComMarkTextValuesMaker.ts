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
import { forEachObjectEntries, objectKeys, objectLength } from 'shared/utils/object.utils';
import { cmIDB } from '../state';

export const useCmComMarkTextValuesMaker = (
  com: CmCom | und,
  src: CmAudioSrc | nil,
  textCase: TextCase | nil,
  nameSpacei?: number,
  rpScope?: CmComTextReplacementScope | 3,
  rpTail?: CmAudioTail | nil,
) => {
  const marks = cmIDB.useAudioTrackMarks(com?.wid);
  const srcMarks = com && checkIsNotNil(src) ? marks?.marks?.[src] : null;
  const markTimes = useMemo(() => objectKeys(srcMarks).map(extractNumber).sort(itNumSort), [srcMarks]);
  const broadcastNameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const slides = useMemo(
    () =>
      com?.makeExpandSlides(
        nameSpacei ?? broadcastNameSpacei,
        true,
        textCase,
        com.makeExpandLines(textCase, rpScope && { scope: rpScope, tail: rpTail ?? null }),
        com.makeExpandLines(textCase),
      ) ?? [],
    [com, broadcastNameSpacei, nameSpacei, textCase, rpScope, rpTail],
  );

  const { timeSlideDict, slideIdTimeSetDict } = useMemo(() => {
    const timeSlideDict: SPRecord<CmComAudioMarkPackTime, CmBroadcastMonolineSlide> = {};
    const slideIdTimeSetDict: SPRecord<CmBroadcastMonolineSlideOrdStrId, Set<CmComAudioMarkPackTime>> = {};

    const result = { timeSlideDict, slideIdTimeSetDict };

    if (checkIsNil(srcMarks) || !objectLength(slides)) return result;

    const idSlideDict: Record<CmBroadcastMonolineSlideOrdStrId, CmBroadcastMonolineSlide> = {};

    slides.forEach(slide => (idSlideDict[slide.id] = slide));

    forEachObjectEntries(srcMarks, (time, value) => {
      if (!value || !checkIsArray(value.sel)) return;

      const id = convertCmBroadcastMonolineSlideOrdLineId(value.sel);
      if (idSlideDict[id]) {
        timeSlideDict[time] = idSlideDict[id];

        (slideIdTimeSetDict[id] ??= new Set()).add(extractNumber(time));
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
