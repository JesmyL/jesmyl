import { useDebounceValue } from '#shared/lib/hooks/useDebounceValue';
import { cmComAudioPlayerIsPlayAtom, cmIDB, useCmComMarkTextValuesMaker } from '$cm/ext';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { useAtomValue } from 'atomaric';
import { useState } from 'react';
import { CmComTextReplacementScope } from 'shared/api';
import { makeCmComAudioMarkTitleBySelector } from 'shared/const/cm/order/makeCmComAudioMarkTitleBySelector';
import { TextCase } from 'shared/model/common';
import { extractNumber } from 'shared/utils';
import { checkIsCmBroadcastMonolineSlideSelector } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideSelector.utils';
import { takeCmIsPhantomRepeatSlideSelector } from 'shared/utils/cm/com/takeCmIsPhantomRepeatSlideSelector.utils';
import { takeCmPhantomMonolineSlideText } from 'shared/utils/cm/com/takeCmPhantomMonolineSlideText.utils';
import { CmEditorComAudioTimeConfiguratorModalSource } from '../model/TimeConfiguratorModal.model';
import { makeCmEditorComAudioTimeConfiguratorAddMaker } from './makeCmEditorComAudioTimeConfiguratorAddMaker';

export const useCmEditorComAudioTimeConfiguratorModalState = (source: CmEditorComAudioTimeConfiguratorModalSource) => {
  const { time, com, src, pinTimeAtom, nameSpaceSlides, nameSpacei } = source;
  const trackMarks = cmIDB.useAudioTrackMarks(com.wid);
  const editPacks = useAtomValue(cmComEditorAudioMarksEditPacksAtom);
  const value = trackMarks?.marks?.[src]?.[time] ?? editPacks[com.wid]?.[src]?.[time];
  const selector = value ?? null;
  const tupleSelector = checkIsCmBroadcastMonolineSlideSelector(selector) ? selector : null;
  const { title, isShortTime } = makeCmComAudioMarkTitleBySelector(time, com, selector, trackMarks?.marks?.[src]);
  const [currentTime, setCurrentTime] = useState(() => extractNumber(time));
  const isPause = useDebounceValue(!useAtomValue(cmComAudioPlayerIsPlayAtom), 500);
  const { timeSlideDict, slides } = useCmComMarkTextValuesMaker(
    com,
    src,
    TextCase.AsIs,
    undefined,
    CmComTextReplacementScope.TrackSlides,
    src,
  );
  const phantomText = tupleSelector && takeCmPhantomMonolineSlideText(slides, tupleSelector);
  const isPhantom = tupleSelector
    ? takeCmIsPhantomRepeatSlideSelector(nameSpaceSlides, nameSpacei, tupleSelector)
    : false;
  const addMaker = makeCmEditorComAudioTimeConfiguratorAddMaker(currentTime, setCurrentTime);

  return {
    state: { time, com, src, pinTimeAtom, selector, tupleSelector, title, isShortTime, isPhantom, slides },
    currentTime,
    isPause,
    addMaker,
    text: phantomText ?? timeSlideDict[time]?.text,
  };
};
