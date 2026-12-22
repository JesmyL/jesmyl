import { makeRegExp } from 'regexpert';
import { CmComLinei, CmComLineiZero, CmComNewlinerRepeati, CmComNewlinerWordi, CmComOrderWid } from 'shared/api';
import { CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';
import {
  convertCmBroadcastMonolineSlideOrdLineId,
  makeCmBroadcastMonolineSlideOrdLineId,
} from 'shared/utils/cm/com/makeCmBroadcastMonolineSlideOrdId';

const placeholderKeyReg = makeRegExp('/^(\\d+(?:\\.\\d+)?)(?:l(\\d+))?(?:r(\\d+))?(?:w(\\d+))?$/');

export const takeCmAudioMarkPlaceholderKey = (selector: CmBroadcastMonolineSlideSelectorId) =>
  convertCmBroadcastMonolineSlideOrdLineId(selector).slice(1);

export const takeCmAudioMarkSelectorByPlaceholderKey = (key: string): CmBroadcastMonolineSlideSelectorId => {
  const match = key.match(placeholderKeyReg);
  if (!match) throw `Invalid audio mark placeholder key: ${key}`;

  const [, ordw, linei, repeati, wordi] = match;

  return makeCmBroadcastMonolineSlideOrdLineId(
    +ordw as CmComOrderWid,
    linei ? (+linei as CmComLinei) : CmComLineiZero,
    repeati ? (+repeati as CmComNewlinerRepeati) : null,
    wordi ? (+wordi as CmComNewlinerWordi) : null,
  );
};
