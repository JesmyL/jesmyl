import { CmComAudioMarkPackTime, CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';
import { checkIsNil, checkIsNotNil, checkIsString } from 'shared/utils/checkIs';
import { forEachObjectEntries } from 'shared/utils/object.utils';

export const takeCmEditorTabComAudioMarksAnchorSlideId = ({
  pinTime,
  markTimes,
  slideIdTimeSetDict,
  renderedSlideIds,
  selector,
}: {
  pinTime: CmComAudioMarkPackTime | nil;
  markTimes: CmComAudioMarkPackTime[];
  slideIdTimeSetDict: SPRecord<CmBroadcastMonolineSlideOrdStrId, Set<CmComAudioMarkPackTime>>;
  renderedSlideIds: Set<CmBroadcastMonolineSlideOrdStrId>;
  selector: CmComAudioMarkSelector | nil;
}) => {
  if (checkIsNil(pinTime) || !checkIsString(selector)) return null;

  const slideIdByTime = new Map<CmComAudioMarkPackTime, CmBroadcastMonolineSlideOrdStrId>();
  forEachObjectEntries(slideIdTimeSetDict, (slideId, times) => {
    if (!renderedSlideIds.has(slideId)) return;
    times?.forEach(time => slideIdByTime.set(time, slideId));
  });

  if (slideIdByTime.has(pinTime)) return null;

  const anchorTime = markTimes.findLast(time => time < pinTime && slideIdByTime.has(time));

  return checkIsNotNil(anchorTime) ? (slideIdByTime.get(anchorTime) ?? null) : null;
};
