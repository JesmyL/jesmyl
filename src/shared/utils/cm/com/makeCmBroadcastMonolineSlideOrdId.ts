import {
  CmComLinei,
  CmComLineiZero,
  CmComNewlinerRepeati,
  CmComNewlinerRepeatiZero,
  CmComNewlinerWordi,
  CmComOrderWid,
} from 'shared/api';
import { CmBroadcastMonolineSlideOrdStrId, CmBroadcastMonolineSlideSelectorId } from 'shared/model/cm/broadcast';

export const convertCmBroadcastMonolineSlideOrdLineId = (it: CmBroadcastMonolineSlideSelectorId) =>
  makeCmBroadcastMonolineSlideOrdLineStrId(it[0], it[1] ?? CmComLineiZero, it[2], it[3]);

export const makeCmBroadcastMonolineSlideOrdLineId = (
  ordw: CmComOrderWid,
  linei: CmComLinei,
  repeati: CmComNewlinerRepeati | nil,
  wordi: CmComNewlinerWordi | nil,
): CmBroadcastMonolineSlideSelectorId =>
  wordi
    ? [ordw, linei, repeati ?? CmComNewlinerRepeatiZero, wordi]
    : repeati
      ? [ordw, linei, repeati]
      : linei
        ? [ordw, linei]
        : [ordw];

export const makeCmBroadcastMonolineSlideOrdLineStrId = (
  ordw: CmComOrderWid,
  linei: CmComLinei,
  repeati: CmComNewlinerRepeati | nil,
  wordi: CmComNewlinerWordi | nil,
): CmBroadcastMonolineSlideOrdStrId =>
  `o${ordw}${linei ? (`l${linei}` as const) : ('' as const)}${repeati ? (`r${repeati}` as const) : ('' as const)}${wordi ? (`w${wordi}` as const) : ('' as const)}`;
