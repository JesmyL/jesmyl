import { CmComLineiZero } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';
import { takeCmBroadcastMonolineSlideByStrId } from 'shared/utils/cm/com/takeCmBroadcastMonolineSlideByStrId.utils';
import { takeCmPhantomBaseSlide } from 'shared/utils/cm/com/takeCmPhantomBaseSlide.utils';
import { makeCmPhantomMonolineSlide } from './makeCmPhantomMonolineSlide.utils';

export const takeCmPhantomMonolineSlideText = (
  slides: CmBroadcastMonolineSlide[],
  selector: CmBroadcastMonolineSlideSelectorId,
) => {
  const base = takeCmPhantomBaseSlide(slides, selector);
  if (!base) return null;

  const repeati = selector[2];
  if (!repeati) return null;

  const strId = makeCmBroadcastMonolineSlideOrdLineStrId(
    selector[0],
    selector[1] ?? CmComLineiZero,
    repeati,
    selector[3],
  );
  if (takeCmBroadcastMonolineSlideByStrId(slides, strId)) return null;

  return makeCmPhantomMonolineSlide(base, base, repeati).text;
};
