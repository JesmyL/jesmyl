import { CmComNewlinerWordiZero } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';

export const takeCmPhantomBaseSlide = (
  slides: CmBroadcastMonolineSlide[],
  selector: CmBroadcastMonolineSlideSelectorId,
) => {
  if (!selector[2]) return null;

  const wordi = selector[3] ?? CmComNewlinerWordiZero;
  const target = slides.find(
    slide => slide.ord.wid === selector[0] && slide.linei === selector[1] && slide.wordi === wordi,
  );

  if (!target) return null;

  return (
    slides.find(
      slide =>
        slide.ord.wid === target.ord.wid &&
        slide.linei === target.linei &&
        slide.wordi === target.wordi &&
        !slide.repeati,
    ) ?? target
  );
};
