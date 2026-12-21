import { IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { addCmAudioMarkPlaceholdersToSlideMarkCounts } from 'shared/utils/cm/com/addCmAudioMarkPlaceholdersToSlideMarkCounts.utils';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';
import { takeTooFewSlidesPhantomMergedSlides } from './takeTooFewSlidesPhantomMergedSlides';
import { takeTupleMarksCount } from './takeTupleMarksCount';

export const takeTooFewSlidesOneResult = (comRow: IExportableCom) => {
  const com = new CmCom(comRow, null, null, Bool.False);
  const slides = com.makeExpandSlides([comRow.nl?.[0] != null ? 0 : 1], true, undefined, com.makeExpandLines(null));
  const tracks = comRow.al ?? [];
  const mismatchi = tracks.findIndex((_, tracki) => {
    const tupleMarksCount = takeTupleMarksCount(comRow.am?.[tracks[tracki]]);
    return tupleMarksCount >= 3 && slides.length > tupleMarksCount * 1.5;
  });
  const markCountByStrId = takeSlideMarkCountByStrId(comRow.am);
  const countByStrId = { ...markCountByStrId };
  addCmAudioMarkPlaceholdersToSlideMarkCounts(countByStrId, comRow.amp);
  const mergedSlides = takeTooFewSlidesPhantomMergedSlides(comRow, slides);

  return {
    mismatchi,
    isMatch:
      mismatchi >= 0 ||
      !!takeTimemarkGroupMarkStateSets(mergedSlides, countByStrId, markCountByStrId).deficientIds.size,
  };
};
