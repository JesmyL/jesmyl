import { cmComAudioPlayerPlaySrcAtom } from '$cm/entities/com-audio-player';
import { useCmComMarkTextValuesMaker } from '$cm/ext';
import { cmIDB } from '$cm/shared/state';
import { useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import { CmAudioTail, CmComAudioMarkPack, CmComTextReplacementScope, parseCmAudioTail } from 'shared/api';
import { TextCase } from 'shared/model/common';
import { useCmAudioMarkControlButtonsContextPhantomSlides } from '../lib/useCmPhantomContextSlides';
import { CmAudioMarkControlButtonsContextProps } from '../model/common';
import { CmAudioMarkControlButtonsContextInner } from '../state/context';
import { makeCmAudioMarkControlButtonsContextControls } from '../lib/makeCmAudioMarkControlButtonsContextControls';

const emptyMarks: NonNullable<CmComAudioMarkPack[CmAudioTail]> = {};

export const CmAudioMarkControlButtonsContextChild = ({
  com,
  isHideShortTime,
  isNeedCompute,
  isUsePhantomSlides,
  mapNode,
  preTimeAtom,
  pendingMarks,
  outerBoundSlideIds,
  rpTail,
  isShowInvisibleSlides,
  children,
}: CmAudioMarkControlButtonsContextProps) => {
  const src = useAtomValue(cmComAudioPlayerPlaySrcAtom);
  const audioTrackMarks = cmIDB.useAudioTrackMarks(com.wid);
  const tail = rpTail !== undefined ? rpTail : parseCmAudioTail(src);
  const srcToMatch = rpTail !== undefined ? tail : src;
  const isActualSrc = !!srcToMatch && com.audio?.some(audioSrc => audioSrc === srcToMatch);
  const marks = tail ? audioTrackMarks?.marks?.[tail] : null;
  const comMarks = marks ?? emptyMarks;
  const slides = useCmComMarkTextValuesMaker(
    com,
    tail,
    TextCase.AsIs,
    undefined,
    CmComTextReplacementScope.TrackSlides,
    tail,
    isShowInvisibleSlides,
  );
  const contextSlides = useCmAudioMarkControlButtonsContextPhantomSlides(
    slides,
    comMarks,
    pendingMarks,
    isUsePhantomSlides,
    outerBoundSlideIds,
  );
  const visibleSlideIds = useMemo(
    () => new Set(contextSlides.slides?.map(slide => slide.id) ?? []),
    [contextSlides.slides],
  );

  const controls = useMemo(() => {
    if (!isNeedCompute || !isActualSrc) return { idDict: {}, afterIdDict: {} };

    return makeCmAudioMarkControlButtonsContextControls({
      com,
      comMarks,
      pendingMarks,
      timeSlideDict: slides.timeSlideDict,
      slideIds: visibleSlideIds,
      slides: contextSlides.slides,
      outerBoundSlideIds,
      preTimeAtom,
      isHideShortTime,
      isUsePhantomSlides,
      mapNode,
    });
  }, [
    isNeedCompute,
    isActualSrc,
    comMarks,
    pendingMarks,
    preTimeAtom,
    com,
    isHideShortTime,
    isUsePhantomSlides,
    slides.timeSlideDict,
    visibleSlideIds,
    contextSlides.slides,
    outerBoundSlideIds,
    mapNode,
  ]);

  return (
    <CmAudioMarkControlButtonsContextInner
      value={useMemo(() => ({ controls, slides: contextSlides }), [controls, contextSlides])}
    >
      {children}
    </CmAudioMarkControlButtonsContextInner>
  );
};
