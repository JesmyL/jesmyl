import { IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { takeSlideMarkStateCountByStrId } from 'shared/utils/cm/com/takeSlideMarkStateCountByStrId.utils';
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
  const countByStrId = takeSlideMarkStateCountByStrId(comRow.am, comRow.amp);
  const mergedSlides = takeTooFewSlidesPhantomMergedSlides(comRow, slides);

  return {
    mismatchi,
    isMatch: mismatchi >= 0 || !!takeTimemarkGroupMarkStateSets(mergedSlides, countByStrId).deficientIds.size,
  };
};
