import { CmComAudioMarkSelector } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { checkIsArray } from 'shared/utils/checkIs';

export const takeCmEditorTabComAudioMarksPlaceholderAnchorIndex = (
  documentSlides: CmBroadcastMonolineSlide[],
  selector: CmComAudioMarkSelector,
  bearsStacks: (slide: CmBroadcastMonolineSlide) => boolean,
) => {
  const referenceIndex = checkIsArray(selector)
    ? documentSlides.findIndex(slide => slide.ord.wid === selector[0])
    : -1;

  for (let slidei = referenceIndex - 1; slidei >= 0; slidei--) {
    if (bearsStacks(documentSlides[slidei])) return slidei;
  }

  return documentSlides.findIndex(bearsStacks);
};
