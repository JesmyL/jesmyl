import { CmComOrderWidNever, IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { addCmAudioMarkPlaceholdersToSlideMarkCounts } from 'shared/utils/cm/com/addCmAudioMarkPlaceholdersToSlideMarkCounts.utils';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';
import { takeCmBroadcastMonolineSlideBoundIds } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { objectKeys } from 'shared/utils/object.utils';
import { takeTooFewSlidesPhantomMergedSlides } from './takeTooFewSlidesPhantomMergedSlides';

export const takeTooFewSlidesBothResult = (comRow: IExportableCom) => {
  const com = new CmCom(comRow, null, null, Bool.False);
  const expandLines = com.makeExpandLines(null);
  const slides0 = com.makeExpandSlides([0], true, undefined, expandLines);
  const slides1Com = new CmCom(comRow, null, null, Bool.False);
  const slides1 = slides1Com.makeExpandSlides([1], true, undefined, slides1Com.makeExpandLines(null));
  const markCountByStrId = takeSlideMarkCountByStrId(comRow.am);
  const countByStrId = { ...markCountByStrId };
  addCmAudioMarkPlaceholdersToSlideMarkCounts(countByStrId, comRow.amp);
  const markedIds = new Set(objectKeys(countByStrId));
  const isMarked = (slide: (typeof slides1)[number]) =>
    markedIds.has(slide.id) || [...slide.ids].some(id => markedIds.has(id));
  const mergedSlides1 = takeTooFewSlidesPhantomMergedSlides(
    comRow,
    slides1,
    takeCmBroadcastMonolineSlideBoundIds(slides0),
  );

  return {
    slidesCount: slides1.length,
    isMatch:
      slides1.some(
        slide =>
          slide.ord.wid !== CmComOrderWidNever &&
          !isMarked(slide) &&
          slides0.some(s0 => s0.ids.has(slide.id) && isMarked(s0)),
      ) || !!takeTimemarkGroupMarkStateSets(mergedSlides1, countByStrId, markCountByStrId).deficientIds.size,
  };
};
