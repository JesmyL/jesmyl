import { CmComLineiZero, CmComNewlinerRepeati } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';

export const cmComNewlinerRepeatiIds = [0, 1, 2, 3, 4, 5] as CmComNewlinerRepeati[];

export const takeCmBroadcastMonolineRealRepeatis = (
  slides: CmBroadcastMonolineSlide[],
  selector: CmBroadcastMonolineSlideSelectorId,
) => {
  const linei = selector[1] ?? CmComLineiZero;
  const wordi = selector[3];

  return new Set(
    cmComNewlinerRepeatiIds.filter(
      repeati =>
        repeati > 0 &&
        takeCmBroadcastMonolineSlideByStrId(
          slides,
          makeCmBroadcastMonolineSlideOrdLineStrId(selector[0], linei, repeati, wordi),
        ) !== null,
    ),
  );
};
