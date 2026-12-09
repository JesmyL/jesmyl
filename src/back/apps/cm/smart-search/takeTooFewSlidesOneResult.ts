import { IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';
import { takeTupleMarksCount } from './takeTupleMarksCount';

export const takeTooFewSlidesOneResult = (comRow: IExportableCom) => {
  const com = new CmCom(comRow, null, null, Bool.False);
  const slides = com.makeExpandSlides([comRow.nl?.[0] != null ? 0 : 1], true, undefined, com.makeExpandLines(null));
  const tracks = comRow.al ?? [];
  const mismatchi = tracks.findIndex((_, tracki) => {
    const marksCount = takeTupleMarksCount(comRow.am?.[tracks[tracki]]);
    return marksCount >= 3 && slides.length > marksCount * 1.5;
  });

  return {
    mismatchi,
    isMatch:
      mismatchi >= 0 ||
      !!takeTimemarkGroupMarkStateSets(slides, takeSlideMarkCountByStrId(comRow.am)).deficientIds.size,
  };
};
