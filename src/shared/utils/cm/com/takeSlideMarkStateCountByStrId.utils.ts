import { CmComAudioMarkPack, CmComAudioMarkPlaceholders } from 'shared/api';
import { addCmAudioMarkPlaceholdersToSlideMarkCounts } from './addCmAudioMarkPlaceholdersToSlideMarkCounts.utils';
import { takeSlideMarkCountByStrId } from './takeSlideMarkCountByStrId.utils';

export const takeSlideMarkStateCountByStrId = (
  marks: CmComAudioMarkPack | nil,
  amp: CmComAudioMarkPlaceholders | nil,
) => {
  const countByStrId = takeSlideMarkCountByStrId(marks);
  addCmAudioMarkPlaceholdersToSlideMarkCounts(countByStrId, amp);
  return countByStrId;
};
