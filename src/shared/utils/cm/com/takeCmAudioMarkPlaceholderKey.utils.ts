import { makeRegExp } from 'regexpert';
import { CmComLinei, CmComNewlinerRepeati, CmComNewlinerSamei, CmComOrderWid } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import {
  convertCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';

const placeholderKeyReg = makeRegExp('/(\\d+(?:\\.\\d+)?)l(\\d+)(?:r(\\d+))?(?:s(\\d+))?/');

export const takeCmAudioMarkPlaceholderKey = (selector: CmBroadcastMonolineSlideSelectorId) =>
  convertCmBroadcastMonolineSlideOrdLineId(selector).slice(1);

export const takeCmAudioMarkSelectorByPlaceholderKey = (key: string): CmBroadcastMonolineSlideSelectorId => {
  const match = key.match(placeholderKeyReg);
  if (!match) throw `Invalid audio mark placeholder key: ${key}`;

  const [, ordw, linei, repeati, samei] = match;

  return makeCmBroadcastMonolineSlideOrdLineId(
    +ordw as CmComOrderWid,
    +linei as CmComLinei,
    repeati ? (+repeati as CmComNewlinerRepeati) : null,
    samei ? (+samei as CmComNewlinerSamei) : null,
  );
};
