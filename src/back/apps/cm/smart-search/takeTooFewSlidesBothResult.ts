import { CmComOrderWidNever, IExportableCom } from 'shared/api';
import { CmCom } from 'shared/const/cm/Com';
import { Bool } from 'shared/enums';
import { convertCmBroadcastMonolineSlideOrdLineId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeSlideMarkCountByStrId } from 'shared/utils/cm/com/takeSlideMarkCountByStrId.utils';
import { takeTimemarkGroupMarkStateSets } from 'shared/utils/cm/com/takeTimemarkDeficientSlideIds.utils';
import { objectValues } from 'shared/utils/object.utils';

const takeMarkedIds = (am: IExportableCom['am']) => {
  const markedIds = new Set<string>();
  objectValues(am).forEach(pack =>
    objectValues(pack).forEach(mark => {
      if (mark && Array.isArray(mark.sel)) markedIds.add(convertCmBroadcastMonolineSlideOrdLineId(mark.sel));
    }),
  );
  return markedIds;
};

export const takeTooFewSlidesBothResult = (comRow: IExportableCom) => {
  const com = new CmCom(comRow, null, null, Bool.False);
  const expandLines = com.makeExpandLines(null);
  const slides0 = com.makeExpandSlides(0, true, undefined, expandLines);
  const slides1Com = new CmCom(comRow, null, null, Bool.False);
  const slides1 = slides1Com.makeExpandSlides(1, true, undefined, slides1Com.makeExpandLines(null));
  const markedIds = takeMarkedIds(comRow.am);
  const isMarked = (slide: (typeof slides1)[number]) =>
    markedIds.has(slide.id) || [...slide.ids].some(id => markedIds.has(id));

  return {
    slidesCount: slides1.length,
    isMatch:
      slides1.some(
        slide =>
          slide.ord.wid !== CmComOrderWidNever &&
          !isMarked(slide) &&
          slides0.some(s0 => s0.ids.has(slide.id) && isMarked(s0)),
      ) || !!takeTimemarkGroupMarkStateSets(slides1, takeSlideMarkCountByStrId(comRow.am)).deficientIds.size,
  };
};
