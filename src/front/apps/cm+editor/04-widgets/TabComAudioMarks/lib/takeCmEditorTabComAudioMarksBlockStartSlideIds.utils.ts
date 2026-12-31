import { CmComOrderWid, CmComOrderWidNever } from 'shared/api';
import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export const takeCmEditorTabComAudioMarksBlockStartSlideIds = (
  slides: CmBroadcastMonolineSlide[],
): Set<CmBroadcastMonolineSlideOrdStrId> => {
  const blockStartSlideIds = new Set<CmBroadcastMonolineSlideOrdStrId>();
  let prevWid: CmComOrderWid | nil = null;

  for (const slide of slides) {
    const wid = slide.ord.wid;
    if (wid === CmComOrderWidNever) continue;

    if (prevWid !== wid) blockStartSlideIds.add(slide.id);
    prevWid = wid;
  }

  return blockStartSlideIds;
};
