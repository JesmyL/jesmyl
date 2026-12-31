import { useDebounceValue } from '#shared/lib/hooks/useDebounceValue';
import { cmComAudioPlayerIsPlayAtom, cmIDB, useCmComMarkTextValuesMaker } from '$cm/ext';
import { cmEditorShowHiddenBlocksAtom } from '$cm+editor/shared/state/atoms';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { useAtomValue } from 'atomaric';
import { useState } from 'react';
import { CmComTextReplacementScope } from 'shared/api';
import { makeCmComAudioMarkTitleBySelector } from 'shared/const/cm/order/makeCmComAudioMarkTitleBySelector';
import { TextCase } from 'shared/model/common';
import { extractNumber } from 'shared/utils';
import { checkIsCmBroadcastMonolineSlideSelector } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideSelector.utils';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';
import { takeCmPhantomMonolineSlideText } from 'shared/utils/cm/com/takeCmPhantomMonolineSlideText.utils';
import { CmEditorComAudioTimeConfiguratorModalSource } from '../model/TimeConfiguratorModal.model';
import { makeCmEditorComAudioTimeConfiguratorAddMaker } from './makeCmEditorComAudioTimeConfiguratorAddMaker';

export const useCmEditorComAudioTimeConfiguratorModalState = (source: CmEditorComAudioTimeConfiguratorModalSource) => {
  const { time, com, src, pinTimeAtom } = source;
  const trackMarks = cmIDB.useAudioTrackMarks(com.wid);
  const editPacks = useAtomValue(cmComEditorAudioMarksEditPacksAtom);
  const markKey = takeCmComAudioMarkPackTimeKey(time);
  const value = trackMarks?.marks?.[src]?.[markKey] ?? editPacks[com.wid]?.[src]?.[markKey];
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
    useAtomValue(cmEditorShowHiddenBlocksAtom),
  );
  const phantomText = tupleSelector && takeCmPhantomMonolineSlideText(slides, tupleSelector);
  const addMaker = makeCmEditorComAudioTimeConfiguratorAddMaker(currentTime, setCurrentTime);

  return {
    state: { time, com, src, pinTimeAtom, selector, tupleSelector, title, isShortTime, slides },
    currentTime,
    isPause,
    addMaker,
    text: phantomText ?? timeSlideDict[time]?.text,
  };
};
