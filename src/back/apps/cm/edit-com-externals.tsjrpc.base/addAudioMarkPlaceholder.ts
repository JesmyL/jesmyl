import { CmAudioSrc, CmComAudioMarkPlaceholders, CmComAudioMarkSelector } from 'shared/api';
import { checkIsCmBroadcastMonolineSlideSelector } from 'shared/utils/cm/com/checkIsCmBroadcastMonolineSlideSelector.utils';
import { makeCmAudioMarkPlaceholderTrack } from 'shared/utils/cm/com/makeCmAudioMarkPlaceholderTrack.utils';
import { takeCmAudioMarkPlaceholderKey } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderKey.utils';
import { takeCmAudioMarkPlaceholderTrackCounts } from 'shared/utils/cm/com/takeCmAudioMarkPlaceholderTrackCounts.utils';

export const addAudioMarkPlaceholder = (
  amp: CmComAudioMarkPlaceholders,
  src: CmAudioSrc,
  selector: CmComAudioMarkSelector,
) => {
  if (!checkIsCmBroadcastMonolineSlideSelector(selector)) return;

  const key = takeCmAudioMarkPlaceholderKey(selector);
  const counts = takeCmAudioMarkPlaceholderTrackCounts(amp[src]);
  counts[key] = (counts[key] ?? 0) + 1;

  const track = makeCmAudioMarkPlaceholderTrack(counts);
  if (track) amp[src] = track;
};
