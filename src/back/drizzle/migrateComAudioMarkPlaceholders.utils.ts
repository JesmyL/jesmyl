import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { checkIsNumber } from 'shared/utils/checkIs';
import { cmSlideIdMigratedWordi } from 'shared/utils/cm/com/cmSlideIdMigratedWordi.utils';

export const migrateLegacyAmpSelector = (
  selector: CmBroadcastMonolineSlideSelectorId,
): CmBroadcastMonolineSlideSelectorId => {
  const fourth = selector[3];
  if (!checkIsNumber(fourth) || fourth < 1) return selector;

  const next = selector.slice() as number[];
  next[3] = cmSlideIdMigratedWordi;
  return next as CmBroadcastMonolineSlideSelectorId;
};
