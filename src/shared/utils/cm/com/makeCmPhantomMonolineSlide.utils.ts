import { CmComNewlinerRepeati } from 'shared/api';
import { CmBroadcastMonolineSlide } from 'shared/model/cm/broadcast';
import { makeSymbolFreeUpperCaseSlavicText } from 'shared/utils/cm/com/const';
import { makeCmBroadcastMonolineSlideOrdLineStrId } from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';

export const makeCmPhantomMonolineSlide = (
  source: CmBroadcastMonolineSlide,
  base: CmBroadcastMonolineSlide,
  repeati: CmComNewlinerRepeati,
) => {
  const id = makeCmBroadcastMonolineSlideOrdLineStrId(source.ord.wid, source.linei, repeati, source.samei);

  return {
    _id: makeCmBroadcastMonolineSlideOrdLineStrId(source.ord.wid, source.linei, repeati, undefined),
    id,
    ids: new Set([id]),
    ord: source.ord,
    lines: base.lines,
    text: base.text,
    linei: source.linei,
    repeati,
    samei: source.samei,
    fromLinei: base.fromLinei,
    toLinei: base.toLinei,
    minText: makeSymbolFreeUpperCaseSlavicText(base.text),
  } satisfies CmBroadcastMonolineSlide;
};
