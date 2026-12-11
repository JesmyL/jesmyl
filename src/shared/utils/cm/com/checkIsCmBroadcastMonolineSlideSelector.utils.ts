import { CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { checkIsArray } from 'shared/utils/checkIs';

export const checkIsCmBroadcastMonolineSlideSelector = (
  selector: CmComAudioMarkSelector | nil,
): selector is CmBroadcastMonolineSlideSelectorId => checkIsArray(selector);
