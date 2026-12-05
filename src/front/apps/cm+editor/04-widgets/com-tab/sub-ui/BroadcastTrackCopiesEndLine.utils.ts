import { CmBroadcastMonolineSlide, CmBroadcastSlideLine } from 'shared/model/cm/broadcast';

export const takeCmEditorComTabBroadcastEndLinesBySlide = (
  expandLines: CmBroadcastSlideLine[],
  mainSlides: CmBroadcastMonolineSlide[],
) => {
  const endLines = new Map<CmBroadcastMonolineSlide, CmBroadcastSlideLine>();
  let expandLinei = 0;

  mainSlides.forEach(slide => {
    while (
      expandLinei < expandLines.length &&
      (expandLines[expandLinei].totalLinei !== slide.fromLinei ||
        expandLines[expandLinei].repeati !== slide.repeati ||
        expandLines[expandLinei].ord.wid !== slide.ord.wid)
    )
      expandLinei++;

    const endTarget = slide.toLinei - 1;
    let endLinei = expandLinei;
    while (endLinei < expandLines.length && expandLines[endLinei].totalLinei < endTarget) endLinei++;

    const endLine = expandLines[endLinei]?.totalLinei === endTarget ? expandLines[endLinei] : expandLines[endLinei - 1];
    if (!endLine) return;

    expandLinei = endLinei;
    endLines.set(slide, endLine);
  });

  return endLines;
};
