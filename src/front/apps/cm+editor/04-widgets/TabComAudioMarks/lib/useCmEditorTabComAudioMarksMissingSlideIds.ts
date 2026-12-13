import { cmIDB } from '$cm/ext';
import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { useAtomValue } from 'atomaric';
import { useMemo } from 'react';
import { CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { takeCmEditorTabComAudioMarksMissingSlideIds } from './takeCmEditorTabComAudioMarksMissingSlideIds.utils';

export const useCmEditorTabComAudioMarksMissingSlideIds = (comw: CmComWid, slides: CmBroadcastMonolineSlide[]) => {
  const marks = cmIDB.useAudioTrackMarks(comw)?.marks;
  const amp = cmIDB.useAudioMarkPlaceholders(comw)?.amp;
  const pending = useAtomValue(cmComEditorAudioMarksEditPacksAtom)[comw];

  return useMemo(
    () => takeCmEditorTabComAudioMarksMissingSlideIds(marks, pending, slides, amp),
    [amp, marks, pending, slides],
  );
};
