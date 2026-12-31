import { cmBroadcastCurrentNameSpaceiAtom } from '$cm/entities/broadcast';
import { useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import {
  CmAudioSlide,
  CmAudioTail,
  CmComAudioMarkPackTime,
  CmAudioSrc,
  CmComTextReplacementScope,
  Langi,
} from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { makeCmComAudioMarkTitleEmptySelector } from 'shared/const/cm/order/makeCmComAudioMarkTitleBySelector';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { TextCase } from 'shared/model/common';
import { checkIsArray, checkIsNil, checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import { takeCmBroadcastMonolineSlideBoundIds } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { takeCmPhantomMonolineSlides } from 'shared/utils/cm/com/takeCmPhantomMonolineSlides.utils';
import { makeCmComOrderRepeatedText } from 'shared/utils/cm/order';
import { objectValues } from 'shared/utils/object.utils';
import { useCmComMarkTextValuesMaker } from './useCmComMarkTextValuesMaker';

export const useCmComAudioMarkSlides = (
  com: CmCom | und,
  src: CmAudioSrc | nil,
  textCase: TextCase | nil,
  nameSpaceiVariants?: number[],
  rpScope?: CmComTextReplacementScope | 3,
  rpTail?: CmAudioTail | nil,
  isShowInvisibleSlides?: boolean,
) => {
  const {
    markTimes: wholeMarkTimes,
    timeSlideDict,
    srcMarks,
    slides: realSlides,
  } = useCmComMarkTextValuesMaker(com, src, textCase, nameSpaceiVariants, rpScope, rpTail, isShowInvisibleSlides);
  const langi = com?.langi ?? Langi.Ru;
  const broadcastNameSpacei = useAtomValue(cmBroadcastCurrentNameSpaceiAtom);
  const currentNameSpacei = nameSpaceiVariants?.[0] ?? broadcastNameSpacei;
  const outerBoundSlideIds = useMemo(() => {
    const boundIds = new Set<CmBroadcastMonolineSlideOrdStrId>();
    if (!com) return boundIds;

    const expandLines = com.makeExpandLines(textCase, rpScope && { scope: rpScope, tail: rpTail ?? null });
    const originalExpandLines = com.makeExpandLines(textCase);

    (com.top.nl ?? []).forEach((_, nli) => {
      if (nli === currentNameSpacei) return;

      takeCmBroadcastMonolineSlideBoundIds(
        com.makeExpandSlides([nli], true, textCase, expandLines, originalExpandLines),
      ).forEach(id => boundIds.add(id));
    });

    return boundIds;
  }, [com, currentNameSpacei, rpScope, rpTail, textCase]);
  const { phantomSlides } = useMemo(
    () =>
      takeCmPhantomMonolineSlides(realSlides, objectValues(srcMarks ?? {}).filter(checkIsNotNil), outerBoundSlideIds),
    [outerBoundSlideIds, realSlides, srcMarks],
  );
  const phantomById = useMemo(() => new Map(phantomSlides.map(slide => [slide.id, slide])), [phantomSlides]);

  const { audioSlides, markTimes } = useMemo(() => {
    const audioSlides: CmAudioSlide[] = [];
    const markTimes: CmComAudioMarkPackTime[] = [];
    const markPairs: { audioSlide: CmAudioSlide; time: CmComAudioMarkPackTime }[] = [];

    if (!com) return { markTimes, audioSlides };

    for (let timei = wholeMarkTimes.length - 1; timei >= 0; timei--) {
      const time = wholeMarkTimes[timei];
      const selector = srcMarks?.[takeCmComAudioMarkPackTimeKey(time)];

      if (checkIsString(selector)) {
        if (selector === '-') continue;

        markPairs.push({
          time,
          audioSlide: {
            text: makeCmComAudioMarkTitleEmptySelector(selector, srcMarks, time, langi),
            time,
            timei,
            isChorded: !selector,
          },
        });

        continue;
      }

      if (checkIsNil(selector)) continue;
      if (!checkIsArray(selector)) continue;

      const slide = timeSlideDict[time] ?? phantomById.get(convertCmBroadcastMonolineSlideOrdLineId(selector));
      if (!slide) continue;

      markPairs.push({
        time,
        audioSlide: {
          slide,
          text: slide.lines.join('\n'),
          time,
          timei,
          isChorded: slide.ord.isChBlock(),
        },
      });
    }

    markPairs.sort((left, right) => left.time - right.time);

    for (let pairi = markPairs.length - 1; pairi >= 0; pairi--) {
      const { audioSlide, time } = markPairs[pairi];
      const prevSlide = audioSlides.at(0);

      if (prevSlide) prevSlide.minText ??= makeSymbolFreeUpperCaseSlavicText(prevSlide.text);
      audioSlide.minText ??= makeSymbolFreeUpperCaseSlavicText(audioSlide.text);

      if (prevSlide?.minText === audioSlide.minText) {
        audioSlide.rem = (prevSlide.rem ??= 1) + 1;
        (audioSlide.r = prevSlide.r ??= { r: 1 }).r++;
      }

      audioSlides.unshift(audioSlide);
      markTimes.unshift(time);
    }

    audioSlides.forEach(slide => {
      if (slide.r) slide.text = makeCmComOrderRepeatedText(slide.text, slide.r.r, slide.rem);
    });

    return { markTimes, audioSlides };
  }, [com, langi, srcMarks, timeSlideDict, wholeMarkTimes, phantomById]);

  return { audioSlides, markTimes, timeSlideDict };
};
