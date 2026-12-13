import { CmBroadcastMonolineSlide, CmBroadcastMonolineSlideOrdStrId } from 'shared/model/cm/broadcast';

export const takeCmEditorTabComAudioMarksOtherNameSpaceiIndex = (
  slidesByNl: CmBroadcastMonolineSlide[][],
  nameSpacei: number,
  selStrId: CmBroadcastMonolineSlideOrdStrId,
) => slidesByNl.findIndex((slides, nli) => nameSpacei !== nli && slides.some(slide => slide.id === selStrId));
