import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';

export const takeCmBroadcastMonolineSlideUndecoratedText = (slide: CmBroadcastMonolineSlide) =>
  slide.lines.join('\n').trim();

export const takeCmBroadcastMonolineSlideRawLine = (slide: CmBroadcastMonolineSlide) =>
  slide.ord.text.split('\n')[slide.linei] ?? '';
