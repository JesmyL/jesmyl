import { CmComNewlinerSameiZero } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';

export const takeCmPhantomBaseSlide = (
  slides: CmBroadcastMonolineSlide[],
  selector: CmBroadcastMonolineSlideSelectorId,
) => {
  if (!selector[2]) return null;

  const samei = selector[3] ?? CmComNewlinerSameiZero;
  const target = slides.find(
    slide => slide.ord.wid === selector[0] && slide.linei === selector[1] && slide.samei === samei,
  );

  if (!target) return null;

  return (
    slides.find(
      slide =>
        slide.ord.wid === target.ord.wid &&
        slide.linei === target.linei &&
        slide.samei === target.samei &&
        !slide.repeati,
    ) ?? target
  );
};
