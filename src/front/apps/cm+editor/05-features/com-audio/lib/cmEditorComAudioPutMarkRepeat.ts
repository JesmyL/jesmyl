import { cmComEditorAudioMarksEditPacksAtom } from '$cm+editor/shared/state/com';
import { CmAudioTail, CmComAudioMarkPackTime, CmComLineiZero, CmComNewlinerRepeati, CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmComAudioMarkPackTimeKey } from 'shared/utils/cm/com/takeCmComAudioMarkPackTimeKey.utils';

export const cmEditorComAudioPutMarkRepeat = (
  comw: CmComWid,
  src: CmAudioTail,
  time: CmComAudioMarkPackTime,
  selector: CmBroadcastMonolineSlideSelectorId,
  repeati: CmComNewlinerRepeati,
) => {
  cmComEditorAudioMarksEditPacksAtom.do.putMarks(comw, src, {
    [takeCmComAudioMarkPackTimeKey(time)]: makeCmBroadcastMonolineSlideOrdLineId(
      selector[0],
      selector[1] ?? CmComLineiZero,
      repeati,
      selector[3],
    ),
  });
};
