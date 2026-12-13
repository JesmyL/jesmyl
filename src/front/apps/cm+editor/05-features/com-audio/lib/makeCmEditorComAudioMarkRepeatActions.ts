import { CmAudioTail, CmComAudioMarkPackTime, CmComWid } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { cmComNewlinerRepeatiIds } from 'shared/utils/cm/com/takeCmBroadcastMonolineRealRepeatis.utils';
import { objectFromEntries } from 'shared/utils/object.utils';
import { cmEditorComAudioPutMarkRepeat } from './cmEditorComAudioPutMarkRepeat';

export const makeCmEditorComAudioMarkRepeatActions = (
  comw: CmComWid,
  src: CmAudioTail,
  time: CmComAudioMarkPackTime,
  selector: CmBroadcastMonolineSlideSelectorId,
) =>
  objectFromEntries(
    cmComNewlinerRepeatiIds.map(
      repeati => [repeati, () => cmEditorComAudioPutMarkRepeat(comw, src, time, selector, repeati)] as const,
    ),
  );
